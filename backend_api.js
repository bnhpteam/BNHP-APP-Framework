/**
 * BNHP APP 后端API服务器
 * 
 * 功能:
 * 1. 密钥分片存储API
 * 2. WebSocket实时消息服务
 * 3. Redis消息队列和缓存
 * 
 * 部署建议: Railway, Render, 或自建服务器(需要支持WebSocket)
 * 注意: Vercel不支持WebSocket,不推荐用于此项目
 */

const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const crypto = require('crypto');
const Redis = require('ioredis');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // 生产环境应设置为您的APP域名
    methods: ['GET', 'POST']
  }
});

const PORT = process.env.PORT || 3000;

// Redis配置
const redis = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  // 如果使用Redis Cloud等服务,可能需要TLS
  tls: process.env.REDIS_TLS === 'true' ? {} : undefined
});

// Redis订阅客户端(用于跨服务器消息同步)
const redisSub = redis.duplicate();

// 中间件
app.use(cors());
app.use(express.json());

// 简单的内存存储(生产环境应使用数据库)
const keySharesStore = new Map();

// 在线用户映射 (userId -> socketId)
const onlineUsers = new Map();

// ============================================
// 工具函数
// ============================================

/**
 * 加密密钥分片
 */
function encryptKeyShare(keyShare, secret) {
  const algorithm = 'aes-256-gcm';
  const key = crypto.scryptSync(secret, 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, key, iv);
  
  let encrypted = cipher.update(keyShare, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex'),
  };
}

/**
 * 解密密钥分片
 */
function decryptKeyShare(encryptedData, secret) {
  const algorithm = 'aes-256-gcm';
  const key = crypto.scryptSync(secret, 'salt', 32);
  const decipher = crypto.createDecipheriv(
    algorithm,
    key,
    Buffer.from(encryptedData.iv, 'hex')
  );
  
  decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));
  
  let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
}

/**
 * 生成消息ID
 */
function generateMessageId() {
  return `msg_${Date.now()}_${crypto.randomBytes(8).toString('hex')}`;
}

// ============================================
// REST API路由
// ============================================

/**
 * 健康检查
 */
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    services: {
      api: 'running',
      websocket: 'running',
      redis: redis.status === 'ready' ? 'connected' : 'disconnected'
    }
  });
});

/**
 * 保存密钥分片
 * POST /api/keyshares
 */
app.post('/api/keyshares', (req, res) => {
  try {
    const { userId, keyShare } = req.body;
    
    if (!userId || !keyShare) {
      return res.status(400).json({ error: 'Missing userId or keyShare' });
    }
    
    // 加密密钥分片
    const encrypted = encryptKeyShare(
      JSON.stringify(keyShare),
      process.env.ENCRYPTION_SECRET || 'default-secret-change-me'
    );
    
    // 存储加密的密钥分片
    keySharesStore.set(userId, {
      ...encrypted,
      createdAt: new Date().toISOString(),
    });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to save key share:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * 获取密钥分片
 * GET /api/keyshares/:userId
 */
app.get('/api/keyshares/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    const encryptedData = keySharesStore.get(userId);
    
    if (!encryptedData) {
      return res.status(404).json({ error: 'Key share not found' });
    }
    
    // 解密密钥分片
    const decrypted = decryptKeyShare(
      encryptedData,
      process.env.ENCRYPTION_SECRET || 'default-secret-change-me'
    );
    
    const keyShare = JSON.parse(decrypted);
    
    res.json({ keyShare });
  } catch (error) {
    console.error('Failed to get key share:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * 删除密钥分片
 * DELETE /api/keyshares/:userId
 */
app.delete('/api/keyshares/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    
    if (!keySharesStore.has(userId)) {
      return res.status(404).json({ error: 'Key share not found' });
    }
    
    keySharesStore.delete(userId);
    
    res.json({ success: true });
  } catch (error) {
    console.error('Failed to delete key share:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * 获取聊天历史
 * GET /api/messages/:conversationId
 */
app.get('/api/messages/:conversationId', async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { limit = 50, before } = req.query;
    
    // 从Redis获取消息历史
    const messages = await redis.lrange(
      `conversation:${conversationId}:messages`,
      0,
      parseInt(limit) - 1
    );
    
    const parsedMessages = messages.map(msg => JSON.parse(msg));
    
    res.json({ messages: parsedMessages });
  } catch (error) {
    console.error('Failed to get messages:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * 获取用户的会话列表
 * GET /api/conversations/:userId
 */
app.get('/api/conversations/:userId', async (req, res) => {
  try {
    const { userId } = req.params;
    
    // 从Redis获取用户的会话列表
    const conversationIds = await redis.smembers(`user:${userId}:conversations`);
    
    const conversations = await Promise.all(
      conversationIds.map(async (convId) => {
        const lastMessage = await redis.lindex(`conversation:${convId}:messages`, 0);
        const unreadCount = await redis.get(`conversation:${convId}:unread:${userId}`) || 0;
        
        return {
          id: convId,
          lastMessage: lastMessage ? JSON.parse(lastMessage) : null,
          unreadCount: parseInt(unreadCount)
        };
      })
    );
    
    res.json({ conversations });
  } catch (error) {
    console.error('Failed to get conversations:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================================
// WebSocket消息服务
// ============================================

/**
 * 用户连接
 */
io.on('connection', (socket) => {
  console.log(`[WebSocket] Client connected: ${socket.id}`);
  
  let currentUserId = null;
  
  /**
   * 用户认证
   */
  socket.on('authenticate', async ({ userId, token }) => {
    try {
      // TODO: 验证token的有效性
      // 在生产环境中,应该验证JWT token或其他认证凭证
      
      currentUserId = userId;
      onlineUsers.set(userId, socket.id);
      
      // 加入用户的个人房间
      socket.join(`user:${userId}`);
      
      // 通知其他用户该用户上线
      socket.broadcast.emit('user:online', { userId });
      
      // 设置Redis中的在线状态
      await redis.setex(`user:${userId}:online`, 300, socket.id); // 5分钟过期
      
      socket.emit('authenticated', { success: true });
      
      console.log(`[WebSocket] User authenticated: ${userId}`);
    } catch (error) {
      console.error('[WebSocket] Authentication failed:', error);
      socket.emit('error', { message: 'Authentication failed' });
    }
  });
  
  /**
   * 发送消息
   */
  socket.on('message:send', async (data) => {
    try {
      const { conversationId, recipientId, content, type = 'text' } = data;
      
      if (!currentUserId) {
        return socket.emit('error', { message: 'Not authenticated' });
      }
      
      // 创建消息对象
      const message = {
        id: generateMessageId(),
        conversationId,
        senderId: currentUserId,
        recipientId,
        content,
        type,
        timestamp: new Date().toISOString(),
        status: 'sent'
      };
      
      // 保存消息到Redis
      await redis.lpush(
        `conversation:${conversationId}:messages`,
        JSON.stringify(message)
      );
      
      // 限制消息历史长度(保留最近1000条)
      await redis.ltrim(`conversation:${conversationId}:messages`, 0, 999);
      
      // 更新会话列表
      await redis.sadd(`user:${currentUserId}:conversations`, conversationId);
      await redis.sadd(`user:${recipientId}:conversations`, conversationId);
      
      // 增加未读计数
      await redis.incr(`conversation:${conversationId}:unread:${recipientId}`);
      
      // 发送消息给发送者(确认)
      socket.emit('message:sent', message);
      
      // 发送消息给接收者
      io.to(`user:${recipientId}`).emit('message:received', message);
      
      // 发布到Redis(用于跨服务器同步)
      await redis.publish('messages', JSON.stringify({
        type: 'new_message',
        message
      }));
      
      console.log(`[WebSocket] Message sent: ${currentUserId} -> ${recipientId}`);
    } catch (error) {
      console.error('[WebSocket] Failed to send message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });
  
  /**
   * 标记消息为已读
   */
  socket.on('message:read', async (data) => {
    try {
      const { conversationId } = data;
      
      if (!currentUserId) {
        return socket.emit('error', { message: 'Not authenticated' });
      }
      
      // 重置未读计数
      await redis.set(`conversation:${conversationId}:unread:${currentUserId}`, 0);
      
      socket.emit('message:read:success', { conversationId });
      
      console.log(`[WebSocket] Messages read: ${currentUserId} in ${conversationId}`);
    } catch (error) {
      console.error('[WebSocket] Failed to mark as read:', error);
      socket.emit('error', { message: 'Failed to mark as read' });
    }
  });
  
  /**
   * 正在输入
   */
  socket.on('typing:start', ({ conversationId, recipientId }) => {
    if (!currentUserId) return;
    
    io.to(`user:${recipientId}`).emit('typing:start', {
      conversationId,
      userId: currentUserId
    });
  });
  
  /**
   * 停止输入
   */
  socket.on('typing:stop', ({ conversationId, recipientId }) => {
    if (!currentUserId) return;
    
    io.to(`user:${recipientId}`).emit('typing:stop', {
      conversationId,
      userId: currentUserId
    });
  });
  
  /**
   * 心跳(保持在线状态)
   */
  socket.on('heartbeat', async () => {
    if (currentUserId) {
      await redis.setex(`user:${currentUserId}:online`, 300, socket.id);
    }
  });
  
  /**
   * 用户断开连接
   */
  socket.on('disconnect', async () => {
    if (currentUserId) {
      onlineUsers.delete(currentUserId);
      await redis.del(`user:${currentUserId}:online`);
      
      // 通知其他用户该用户下线
      socket.broadcast.emit('user:offline', { userId: currentUserId });
      
      console.log(`[WebSocket] User disconnected: ${currentUserId}`);
    } else {
      console.log(`[WebSocket] Client disconnected: ${socket.id}`);
    }
  });
});

// ============================================
// Redis订阅(用于跨服务器消息同步)
// ============================================

redisSub.subscribe('messages', (err) => {
  if (err) {
    console.error('[Redis] Failed to subscribe:', err);
  } else {
    console.log('[Redis] Subscribed to messages channel');
  }
});

redisSub.on('message', (channel, message) => {
  try {
    const data = JSON.parse(message);
    
    if (data.type === 'new_message') {
      // 如果消息来自其他服务器实例,转发给本地连接的用户
      io.to(`user:${data.message.recipientId}`).emit('message:received', data.message);
    }
  } catch (error) {
    console.error('[Redis] Failed to process message:', error);
  }
});

// ============================================
// 启动服务器
// ============================================

server.listen(PORT, () => {
  console.log('='.repeat(50));
  console.log(`BNHP Backend Server`);
  console.log('='.repeat(50));
  console.log(`HTTP API: http://localhost:${PORT}`);
  console.log(`WebSocket: ws://localhost:${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Redis: ${redis.status}`);
  console.log('='.repeat(50));
});

// 优雅关闭
process.on('SIGTERM', async () => {
  console.log('[Server] SIGTERM received, closing gracefully...');
  
  server.close(() => {
    console.log('[Server] HTTP server closed');
  });
  
  await redis.quit();
  await redisSub.quit();
  
  process.exit(0);
});

module.exports = { app, server, io };
