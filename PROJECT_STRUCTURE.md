# BNHP APP 项目结构

## 目录结构

```
BNHP-Final/
├── app/                          # 应用主目录
│   ├── (auth)/                   # 认证相关页面
│   │   ├── login.tsx             # 登录页面
│   │   └── register.tsx          # 注册页面
│   ├── (tabs)/                   # 主导航栏页面
│   │   ├── _layout.tsx           # 底部导航栏布局
│   │   ├── index.tsx             # 首页(推文)
│   │   ├── explore.tsx           # Web3探索页面
│   │   ├── dex.tsx               # DEX交易页面
│   │   ├── messages.tsx          # 消息页面
│   │   └── wallet.tsx            # 资产(钱包)页面
│   ├── dapp-browser.tsx          # Dapp浏览器页面
│   └── _layout.tsx               # 根布局
├── components/                   # 可复用组件
│   ├── wallet/                   # 钱包相关组件
│   │   ├── AssetList.tsx         # 资产列表
│   │   ├── TransactionHistory.tsx # 交易历史
│   │   └── WalletConnect.tsx     # WalletConnect组件
│   ├── social/                   # 社交相关组件
│   │   ├── PostCard.tsx          # 推文卡片
│   │   ├── UserProfile.tsx       # 用户资料
│   │   └── CommentList.tsx       # 评论列表
│   ├── explore/                  # 探索相关组件
│   │   ├── DappCard.tsx          # Dapp卡片
│   │   ├── TokenCard.tsx         # 代币卡片
│   │   └── SearchBar.tsx         # 搜索栏
│   └── common/                   # 通用组件
│       ├── Button.tsx            # 按钮
│       ├── Input.tsx             # 输入框
│       └── Loading.tsx           # 加载指示器
├── services/                     # 服务层
│   ├── web3auth/                 # Web3Auth MPC钱包
│   │   ├── config.ts             # Web3Auth配置
│   │   ├── auth.ts               # 认证服务
│   │   ├── wallet.ts             # 钱包服务
│   │   └── passkey.ts            # Passkey集成
│   ├── storage/                  # 三分片存储
│   │   ├── device.ts             # 设备存储(分片2)
│   │   ├── passkey.ts            # Passkey存储(分片3)
│   │   └── server.ts             # 服务器存储(分片1)
│   ├── supabase/                 # Supabase后端
│   │   ├── client.ts             # Supabase客户端
│   │   ├── auth.ts               # 用户认证
│   │   ├── posts.ts              # 推文服务
│   │   └── users.ts              # 用户服务
│   └── blockchain/               # 区块链服务
│       ├── provider.ts           # RPC Provider
│       ├── tokens.ts             # 代币查询
│       └── transactions.ts       # 交易服务
├── hooks/                        # 自定义Hooks
│   ├── useWeb3Auth.ts            # Web3Auth Hook
│   ├── useWallet.ts              # 钱包Hook
│   ├── usePasskey.ts             # Passkey Hook
│   └── useDappBrowser.ts         # Dapp浏览器Hook
├── types/                        # TypeScript类型定义
│   └── index.ts                  # 全局类型
├── utils/                        # 工具函数
│   ├── crypto.ts                 # 加密工具
│   ├── format.ts                 # 格式化工具
│   └── validation.ts             # 验证工具
├── constants/                    # 常量
│   ├── chains.ts                 # 支持的区块链
│   ├── tokens.ts                 # 代币列表
│   └── dapps.ts                  # 精选Dapp列表
├── tailwind.config.js            # TailwindCSS配置
├── app.json                      # Expo配置
├── package.json                  # 项目依赖
└── README.md                     # 项目文档
```

## 核心功能模块

### 1. 认证系统
- Passkey认证(主要方式)
- 账户密码认证(备用方式)
- 自定义ID(@username)

### 2. MPC钱包
- 三分片存储: 服务器 + 设备 + Passkey
- 多链支持
- 交易签名
- 资产管理

### 3. 社交功能
- 推文发布/浏览
- 关注/粉丝
- 评论/点赞
- 搜索用户/内容

### 4. Web3探索
- Dapp浏览器(内置WebView)
- 精选Dapp列表
- 代币搜索
- 地址查询

### 5. DEX交易
- 代币兑换
- 流动性池
- 价格图表

### 6. 消息系统
- 私信聊天
- 通讯录
- 通知中心

### 7. 资产管理
- 多链资产查看
- 交易历史
- 发送/接收
- NFT展示
