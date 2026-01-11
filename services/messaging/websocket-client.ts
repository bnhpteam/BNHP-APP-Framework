/**
 * BNHP WebSocket客户端
 * 用于与后端消息服务器建立实时连接
 */

import { io, Socket } from 'socket.io-client';

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId: string;
  content: string;
  type: 'text' | 'image' | 'file';
  timestamp: string;
  status: 'sent' | 'delivered' | 'read';
}

export interface Conversation {
  id: string;
  lastMessage: Message | null;
  unreadCount: number;
}

export type MessageHandler = (message: Message) => void;
export type TypingHandler = (data: { conversationId: string; userId: string }) => void;
export type UserStatusHandler = (data: { userId: string }) => void;

export class WebSocketClient {
  private socket: Socket | null = null;
  private userId: string | null = null;
  private token: string | null = null;
  private messageHandlers: Set<MessageHandler> = new Set();
  private typingStartHandlers: Set<TypingHandler> = new Set();
  private typingStopHandlers: Set<TypingHandler> = new Set();
  private userOnlineHandlers: Set<UserStatusHandler> = new Set();
  private userOfflineHandlers: Set<UserStatusHandler> = new Set();

  constructor(private serverUrl: string) {}

  /**
   * 连接到WebSocket服务器
   */
  connect(userId: string, token: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this.userId = userId;
      this.token = token;

      this.socket = io(this.serverUrl, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      this.socket.on('connect', () => {
        console.log('[WebSocket] Connected');
        this.authenticate();
      });

      this.socket.on('authenticated', (data) => {
        if (data.success) {
          console.log('[WebSocket] Authenticated');
          this.setupEventHandlers();
          resolve();
        } else {
          reject(new Error('Authentication failed'));
        }
      });

      this.socket.on('error', (error) => {
        console.error('[WebSocket] Error:', error);
        reject(error);
      });

      this.socket.on('disconnect', () => {
        console.log('[WebSocket] Disconnected');
      });

      this.socket.on('reconnect', () => {
        console.log('[WebSocket] Reconnected');
        this.authenticate();
      });
    });
  }

  /**
   * 认证
   */
  private authenticate() {
    if (this.socket && this.userId && this.token) {
      this.socket.emit('authenticate', {
        userId: this.userId,
        token: this.token
      });
    }
  }

  /**
   * 设置事件处理器
   */
  private setupEventHandlers() {
    if (!this.socket) return;

    // 接收消息
    this.socket.on('message:received', (message: Message) => {
      console.log('[WebSocket] Message received:', message);
      this.messageHandlers.forEach(handler => handler(message));
    });

    // 消息已发送确认
    this.socket.on('message:sent', (message: Message) => {
      console.log('[WebSocket] Message sent:', message);
      this.messageHandlers.forEach(handler => handler(message));
    });

    // 正在输入
    this.socket.on('typing:start', (data) => {
      this.typingStartHandlers.forEach(handler => handler(data));
    });

    // 停止输入
    this.socket.on('typing:stop', (data) => {
      this.typingStopHandlers.forEach(handler => handler(data));
    });

    // 用户上线
    this.socket.on('user:online', (data) => {
      this.userOnlineHandlers.forEach(handler => handler(data));
    });

    // 用户下线
    this.socket.on('user:offline', (data) => {
      this.userOfflineHandlers.forEach(handler => handler(data));
    });
  }

  /**
   * 发送消息
   */
  sendMessage(conversationId: string, recipientId: string, content: string, type: 'text' | 'image' | 'file' = 'text') {
    if (!this.socket) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit('message:send', {
      conversationId,
      recipientId,
      content,
      type
    });
  }

  /**
   * 标记消息为已读
   */
  markAsRead(conversationId: string) {
    if (!this.socket) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit('message:read', { conversationId });
  }

  /**
   * 发送"正在输入"状态
   */
  startTyping(conversationId: string, recipientId: string) {
    if (!this.socket) return;

    this.socket.emit('typing:start', { conversationId, recipientId });
  }

  /**
   * 发送"停止输入"状态
   */
  stopTyping(conversationId: string, recipientId: string) {
    if (!this.socket) return;

    this.socket.emit('typing:stop', { conversationId, recipientId });
  }

  /**
   * 发送心跳
   */
  sendHeartbeat() {
    if (!this.socket) return;

    this.socket.emit('heartbeat');
  }

  /**
   * 监听消息
   */
  onMessage(handler: MessageHandler) {
    this.messageHandlers.add(handler);
    return () => this.messageHandlers.delete(handler);
  }

  /**
   * 监听"正在输入"
   */
  onTypingStart(handler: TypingHandler) {
    this.typingStartHandlers.add(handler);
    return () => this.typingStartHandlers.delete(handler);
  }

  /**
   * 监听"停止输入"
   */
  onTypingStop(handler: TypingHandler) {
    this.typingStopHandlers.add(handler);
    return () => this.typingStopHandlers.delete(handler);
  }

  /**
   * 监听用户上线
   */
  onUserOnline(handler: UserStatusHandler) {
    this.userOnlineHandlers.add(handler);
    return () => this.userOnlineHandlers.delete(handler);
  }

  /**
   * 监听用户下线
   */
  onUserOffline(handler: UserStatusHandler) {
    this.userOfflineHandlers.add(handler);
    return () => this.userOfflineHandlers.delete(handler);
  }

  /**
   * 断开连接
   */
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  /**
   * 检查是否已连接
   */
  isConnected(): boolean {
    return this.socket !== null && this.socket.connected;
  }
}

// 单例实例
let wsClient: WebSocketClient | null = null;

/**
 * 获取WebSocket客户端单例
 */
export function getWebSocketClient(serverUrl?: string): WebSocketClient {
  if (!wsClient && serverUrl) {
    wsClient = new WebSocketClient(serverUrl);
  }
  
  if (!wsClient) {
    throw new Error('WebSocket client not initialized. Please provide serverUrl.');
  }
  
  return wsClient;
}

/**
 * 初始化WebSocket客户端
 */
export function initWebSocketClient(serverUrl: string): WebSocketClient {
  wsClient = new WebSocketClient(serverUrl);
  return wsClient;
}
