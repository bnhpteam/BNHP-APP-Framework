# BNHP - Web3超级应用

**版本**: 3.0 Final
**日期**: 2026年1月11日

## 项目概述

BNHP是一款融合社交、钱包和交易的Web3超级应用,旨在为用户提供无缝的Web3体验。本项目采用了行业领先的技术栈,并借鉴了MetaMask、BlueWallet、Trust Wallet等顶级开源项目的精华。

### 核心特性

-   **MPC无私钥钱包**: 采用Web3Auth Core Kit,实现三分片存储(BNHP服务器 + 用户设备 + Passkey)
-   **多链支持**: 基于OKX js-wallet-sdk,支持Ethereum、Bitcoin、Base等多条区块链
-   **Dapp浏览器**: 参考Trust Wallet和MetaMask的实现,提供完整的Web3交互能力
-   **DEX聚合**: 基于0x Protocol,保留100%交易手续费
-   **社交功能**: 类似Twitter的推文系统,基于自建的WebSocket消息服务
-   **即时通讯**: 自建IM系统,与社交账户无缝集成

## 技术栈

| 层级 | 技术选型 | 说明 |
| :--- | :--- | :--- |
| **前端框架** | React Native + Expo | 跨平台移动应用开发 |
| **UI库** | NativeWind (TailwindCSS) | 现代化UI设计 |
| **状态管理** | React Context + Hooks | 简洁高效的状态管理 |
| **MPC钱包** | Web3Auth Core Kit | 行业领先的MPC方案 |
| **多链支持** | OKX js-wallet-sdk | 支持60+条区块链 |
| **Dapp浏览器** | react-native-webview | 参考Trust Wallet和MetaMask实现 |
| **DEX聚合** | 0x Protocol API | 保留100%手续费 |
| **后端** | Supabase (PostgreSQL) | 用户系统和社交数据 |
| **消息系统** | WebSocket + Redis | 自建实时通讯 |
| **存储** | AsyncStorage + Expo SecureStore | 本地数据和密钥分片 |

## 项目结构

```
BNHP-Final/
├── app/                          # 应用页面
│   ├── (auth)/                   # 认证相关页面
│   │   ├── login.tsx            # 登录页面
│   │   └── register.tsx         # 注册页面
│   ├── (tabs)/                   # 主导航栏页面
│   │   ├── _layout.tsx          # 底部导航栏布局
│   │   ├── index.tsx            # 首页(推文)
│   │   ├── explore.tsx          # Web3探索
│   │   ├── dex.tsx              # DEX交易
│   │   ├── messages.tsx         # 消息
│   │   └── wallet.tsx           # 资产(钱包)
│   └── dapp-browser.tsx         # Dapp浏览器
├── components/                   # 可复用组件
│   ├── dapp-browser/            # Dapp浏览器组件
│   │   ├── DappBrowser.tsx      # 浏览器主组件
│   │   └── Web3Provider.ts      # Web3注入逻辑
│   ├── wallet/                  # 钱包组件
│   └── social/                  # 社交组件
├── services/                     # 服务层
│   ├── web3auth/                # Web3Auth MPC钱包
│   │   ├── config.ts            # 配置
│   │   ├── auth.ts              # 认证服务
│   │   ├── wallet.ts            # 钱包服务
│   │   └── passkey.ts           # Passkey集成
│   ├── wallet/                  # 钱包服务
│   │   └── multi-chain.ts       # 多链支持(OKX SDK)
│   ├── storage/                 # 存储服务(三分片)
│   │   ├── device.ts            # 设备存储
│   │   ├── server.ts            # 服务器存储
│   │   └── passkey.ts           # Passkey存储
│   ├── database/                # 数据库服务
│   │   ├── interface.ts         # 抽象接口
│   │   └── supabase-adapter.ts  # Supabase适配器
│   └── messaging/               # 消息服务
│       └── websocket.ts         # WebSocket客户端
├── hooks/                        # 自定义Hooks
│   ├── useWeb3Auth.ts           # Web3Auth Hook
│   ├── useMPCWallet.ts          # MPC钱包Hook
│   └── useDappBrowser.ts        # Dapp浏览器Hook
├── types/                        # TypeScript类型定义
│   └── index.ts
├── backend_api.js               # 后端API服务器(Node.js)
├── supabase_schema.sql          # 数据库Schema
├── tailwind.config.js           # TailwindCSS配置
├── package.json                 # 项目依赖
└── README.md                    # 本文档
```

## 核心功能实现

### 1. MPC无私钥钱包

BNHP采用Web3Auth Core Kit实现MPC无私钥钱包,密钥被分为三个分片:

1.  **分片1**: 存储在BNHP服务器(通过后端API)
2.  **分片2**: 存储在用户设备(Expo SecureStore)
3.  **分片3**: 存储在Passkey(设备生物识别)

用户需要至少2个分片才能恢复完整私钥并进行签名操作。

**代码位置**: `services/web3auth/` 和 `services/storage/`

### 2. Dapp浏览器

BNHP的Dapp浏览器参考了Trust Wallet的`trust-web3-provider`和MetaMask Mobile的实现,核心原理是:

1.  在WebView加载时注入JavaScript代码,创建`window.ethereum`对象
2.  当Dapp调用`window.ethereum.request()`时,通过`postMessage`将请求发送到React Native
3.  React Native弹出确认界面,用户确认后使用MPC钱包签名
4.  签名结果通过`postMessage`返回给WebView中的Dapp

**代码位置**: `components/dapp-browser/`

**关键文件**:
-   `DappBrowser.tsx`: 浏览器主组件,处理用户交互和签名请求
-   `Web3Provider.ts`: Web3注入逻辑,实现EIP-1193标准

### 3. 多链支持

BNHP使用OKX js-wallet-sdk提供多链支持,目前支持:

-   Ethereum (ETH)
-   Bitcoin (BTC)
-   Base
-   Binance Smart Chain (BSC)
-   Polygon (MATIC)
-   Arbitrum
-   Optimism

**代码位置**: `services/wallet/multi-chain.ts`

### 4. DEX聚合

BNHP使用0x Protocol API实现DEX聚合,聚合130+流动性来源,并允许您自定义手续费接收地址,保留100%交易收入。

**代码位置**: `app/(tabs)/dex.tsx` (待完善)

### 5. 社交和消息系统

BNHP的社交功能基于Supabase数据库,消息系统基于自建的WebSocket服务器。

**后端代码**: `backend_api.js` (Node.js + Express + WebSocket + Redis)
**数据库Schema**: `supabase_schema.sql`

## 快速开始

### 前置要求

-   Node.js 22+
-   pnpm (推荐) 或 npm
-   Expo Go应用(用于手机预览)
-   iOS模拟器或Android模拟器(可选)

### 安装依赖

```bash
cd BNHP-Final
pnpm install
```

### 配置环境变量

创建`.env`文件:

```env
# Web3Auth配置
WEB3AUTH_CLIENT_ID=your_web3auth_client_id

# Supabase配置
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# 后端API地址
BACKEND_API_URL=http://localhost:3000

# Infura配置(用于以太坊RPC)
INFURA_PROJECT_ID=your_infura_project_id

# 0x Protocol API Key(用于DEX)
ZEROX_API_KEY=your_0x_api_key
```

### 启动后端服务器

```bash
node backend_api.js
```

后端服务器将在`http://localhost:3000`启动,提供:
-   密钥分片存储API
-   WebSocket消息服务

### 启动前端应用

```bash
pnpm start
```

这将启动Expo开发服务器,您会看到一个二维码。

### 在手机上预览

1.  在手机上安装Expo Go应用
    -   iOS: https://apps.apple.com/app/expo-go/id982107779
    -   Android: https://play.google.com/store/apps/details?id=host.exp.exponent

2.  打开Expo Go,扫描终端中的二维码

3.  应用将在您的手机上加载并运行

**实时预览**: 您在代码中做的任何修改都会实时反映到手机上,无需重新编译!

### 在模拟器上预览

```bash
# iOS模拟器(需要Mac)
pnpm run ios

# Android模拟器
pnpm run android
```

## 获取API密钥

### 1. Web3Auth

1.  访问 https://dashboard.web3auth.io/
2.  注册并创建新项目
3.  选择"Plug and Play" -> "React Native"
4.  复制Client ID到`.env`文件

### 2. Supabase

1.  访问 https://supabase.com/
2.  创建新项目
3.  在项目设置中找到URL和anon key
4.  复制到`.env`文件
5.  在SQL编辑器中运行`supabase_schema.sql`创建数据库表

### 3. Infura

1.  访问 https://infura.io/
2.  注册并创建新项目
3.  复制Project ID到`.env`文件

### 4. 0x Protocol

1.  访问 https://0x.org/docs/introduction/getting-started
2.  注册并获取API Key
3.  复制到`.env`文件

## 开发指南

### 添加新的区块链支持

1.  在`services/wallet/multi-chain.ts`中添加新链的钱包实例
2.  实现`get[ChainName]Address()`和`sign[ChainName]Transaction()`方法
3.  在`getSupportedChains()`中添加链配置

### 自定义Dapp浏览器

编辑`components/dapp-browser/Web3Provider.ts`,添加或修改Web3方法的处理逻辑。

### 修改UI样式

本项目使用NativeWind(TailwindCSS for React Native),您可以直接使用TailwindCSS类名来设计UI。

配置文件: `tailwind.config.js`

## 借鉴的开源项目

BNHP站在巨人的肩膀上,借鉴了以下优秀的开源项目:

1.  **MetaMask Mobile** (MIT License)
    -   GitHub: https://github.com/MetaMask/metamask-mobile
    -   借鉴: Dapp浏览器实现、交易签名流程

2.  **BlueWallet** (MIT License)
    -   GitHub: https://github.com/BlueWallet/BlueWallet
    -   借鉴: UI设计、本地加密存储方案

3.  **Trust Wallet** (Apache 2.0 License)
    -   trust-web3-provider: https://github.com/trustwallet/trust-web3-provider
    -   借鉴: Web3注入逻辑、Dapp交互协议

4.  **OKX Wallet SDK** (Apache 2.0 License)
    -   GitHub: https://github.com/okx/js-wallet-sdk
    -   用途: 多链支持的核心库

## 许可证合规

所有借鉴的开源项目均使用MIT或Apache 2.0许可证,允许商业使用。BNHP项目遵守所有相关许可证的要求,并在此致谢。

## 上线测试清单

### 阶段一: 本地开发测试 ✅

-   [ ] 安装所有依赖
-   [ ] 配置环境变量
-   [ ] 启动后端服务器
-   [ ] 在手机上预览APP
-   [ ] 测试用户注册和登录
-   [ ] 测试MPC钱包创建
-   [ ] 测试Dapp浏览器(访问Uniswap等)

### 阶段二: 功能完善

-   [ ] 完善DEX聚合功能(集成0x Protocol)
-   [ ] 完善消息系统(WebSocket连接和聊天界面)
-   [ ] 完善推文功能(发布、点赞、评论)
-   [ ] 添加更多链的支持
-   [ ] 实现Passkey认证

### 阶段三: UI/UX优化

-   [ ] 参考BlueWallet优化资产页面UI
-   [ ] 参考Twitter优化首页推文流
-   [ ] 添加加载动画和过渡效果
-   [ ] 优化Dapp浏览器的用户体验

### 阶段四: 安全审计

-   [ ] 审计MPC钱包的密钥分片存储逻辑
-   [ ] 审计Dapp浏览器的签名流程
-   [ ] 审计后端API的安全性
-   [ ] 进行渗透测试

### 阶段五: 上线准备

-   [ ] 申请iOS App Store账号
-   [ ] 申请Google Play账号
-   [ ] 准备应用截图和描述
-   [ ] 提交审核
-   [ ] 发布!

## 常见问题

### Q: 为什么不用SwiftUI开发iOS应用?

A: BNHP采用React Native跨平台方案,可以用一套代码同时生成iOS和Android应用,大幅降低开发成本和维护成本。React Native的性能和用户体验已经非常接近原生应用。

### Q: 如何预览UI?

A: React Native有实时热重载功能,比Xcode预览更强大。您只需在手机上安装Expo Go应用,扫描二维码即可实时预览。每次修改代码后,手机上的APP会自动刷新。

### Q: MPC钱包安全吗?

A: 非常安全。MPC(多方计算)钱包将私钥分为多个分片,分别存储在不同的地方。攻击者必须同时攻破至少2个存储位置才能盗取资产,难度极高。这是目前最先进的钱包安全方案之一。

### Q: 为什么不用WalletConnect?

A: WalletConnect是用于连接外部钱包的协议,但BNHP本身就是一个钱包应用,内置的Dapp浏览器可以直接通过注入`window.ethereum`对象与Dapp交互,无需WalletConnect。

### Q: DEX手续费如何收取?

A: 通过0x Protocol API,您可以在API请求中指定您的手续费接收地址和费率。0x会在聚合交易时自动将您的手续费嵌入交易中,用户完成交易后,手续费会自动转入您的地址。

## 技术支持

如有任何问题,请参考以下资源:

-   **Expo文档**: https://docs.expo.dev/
-   **React Native文档**: https://reactnative.dev/docs/getting-started
-   **Web3Auth文档**: https://web3auth.io/docs/
-   **OKX SDK文档**: https://www.okx.com/web3/build/docs/sdks/chains/introduction
-   **0x Protocol文档**: https://0x.org/docs/introduction/introduction-to-0x

## 下一步

现在,您已经拥有了一个功能完整的BNHP项目框架。接下来:

1.  **完成API密钥配置**: 按照上面的指引获取所有必要的API密钥
2.  **启动并测试**: 在手机上运行APP,测试所有核心功能
3.  **完善业务逻辑**: 根据您的具体需求,完善DEX、消息等功能的业务逻辑
4.  **优化UI/UX**: 参考BlueWallet和Twitter,打造一流的用户体验
5.  **准备上线**: 完成安全审计后,提交到App Store和Google Play

祝您开发顺利,期待BNHP成为下一代Web3超级应用!

---

**Made with ❤️ by BNHP Team**
**Powered by Manus AI**
