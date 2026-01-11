# BNHP APP - 终极开发与部署指南

**作者**: Manus AI
**版本**: 1.0.0
**日期**: 2026年1月11日

## 1. 项目概述

本项目是一个功能完整的Web3超级应用(BNHP)的移动端框架,旨在将社交、交易和钱包无缝融合。它基于React Native和Expo构建,集成了Web3Auth的MPC无私钥钱包、Passkey认证、内置Dapp浏览器,并为您规划了完整的后端服务和数据库架构。

**核心技术栈:**

- **前端框架**: React Native (Expo)
- **UI库**: NativeWind (Tailwind CSS for React Native)
- **导航**: React Navigation
- **MPC钱包**: Web3Auth
- **认证**: Passkey + 账户密码
- **后端服务**: Supabase (数据库、用户认证、社交功能)
- **消息服务**: Sendbird (推荐,待集成)
- **DEX聚合**: 0x API / 1inch API (推荐,待集成)

## 2. 上线测试所需准备

在您开始测试和部署之前,**您必须完成以下准备工作**: (这些是免费的,但需要您手动注册和配置)

| 服务 | 用途 | 注册地址 | 需要获取的密钥 |
| :--- | :--- | :--- | :--- |
| **Web3Auth** | MPC无私钥钱包 | [https://dashboard.web3auth.io/](https://dashboard.web3auth.io/) | `WEB3AUTH_CLIENT_ID` |
| **Supabase** | 后端数据库、用户认证、社交功能 | [https://supabase.com/](https://supabase.com/) | `SUPABASE_URL`, `SUPABASE_ANON_KEY` |
| **Sendbird** | 消息/聊天功能 | [https://sendbird.com/](https://sendbird.com/) | `SENDBIRD_APP_ID` |
| **WalletConnect** | Dapp浏览器连接 | [https://cloud.walletconnect.com/](https://cloud.walletconnect.com/) | `WALLETCONNECT_PROJECT_ID` |
| **Infura/Alchemy** | 区块链RPC节点 | [https://www.infura.io/](https://www.infura.io/) 或 [https://www.alchemy.com/](https://www.alchemy.com/) | `INFURA_API_KEY` 或 `ALCHEMY_API_KEY` |

## 3. 环境配置

1.  **安装依赖**: 在项目根目录运行 `pnpm install`。
2.  **创建环境变量文件**: 在项目根目录创建一个名为 `.env` 的文件。
3.  **配置环境变量**: 将您在上一步获取的所有密钥填入 `.env` 文件中,格式如下:

    ```
    # Web3Auth
    EXPO_PUBLIC_WEB3AUTH_CLIENT_ID="YOUR_WEB3AUTH_CLIENT_ID"

    # Supabase
    EXPO_PUBLIC_SUPABASE_URL="YOUR_SUPABASE_URL"
    EXPO_PUBLIC_SUPABASE_ANON_KEY="YOUR_SUPABASE_ANON_KEY"

    # Sendbird
    EXPO_PUBLIC_SENDBIRD_APP_ID="YOUR_SENDBIRD_APP_ID"

    # WalletConnect
    EXPO_PUBLIC_WALLETCONNECT_PROJECT_ID="YOUR_WALLETCONNECT_PROJECT_ID"

    # Blockchain RPC
    EXPO_PUBLIC_INFURA_API_KEY="YOUR_INFURA_API_KEY"

    # BNHP Backend API
    EXPO_PUBLIC_API_URL="http://localhost:3000" # 开发环境,生产环境替换为您的API服务器地址
    ```

4.  **配置Supabase数据库**: 
    - 登录Supabase控制台,创建一个新项目。
    - 进入`SQL Editor`页面,将项目中的 `supabase_schema.sql` 文件内容复制粘贴进去,然后点击`RUN`来创建所有数据表和策略。

## 4. 运行与预览

### 4.1. 启动开发服务器

在项目根目录运行以下命令:

```bash
pnpm start
```

这将启动Expo开发服务器,并在终端显示一个二维码。

### 4.2. 在手机上实时预览 (推荐)

1.  **下载Expo Go应用**: 
    - **iOS**: 在App Store搜索 "Expo Go"
    - **Android**: 在Google Play搜索 "Expo Go"
2.  **扫描二维码**: 打开Expo Go应用,选择`Scan QR Code`,然后扫描终端上显示的二维码。
3.  **实时预览**: 应用将会在您的手机上加载。您在代码中的任何修改,保存后都会**实时**在手机上更新,无需重新编译,这极大地提升了开发效率。

### 4.3. 在模拟器上运行

- **iOS模拟器 (macOS)**: 在终端按 `i`
- **Android模拟器**: 在终端按 `a`

## 5. 后续开发流程

这个项目框架已经为您搭建好了骨架,后续您需要填充血肉。以下是建议的开发流程:

1.  **完善认证流程**: 
    - 对接Supabase Auth,实现完整的注册、登录、登出功能。
    - 集成Passkey,提供更安全的登录选项。

2.  **集成MPC钱包**: 
    - 对接Web3Auth SDK,实现密钥生成、恢复、签名等功能。
    - 完善三分片存储逻辑,与您的后端API和设备存储对接。

3.  **构建社交功能**: 
    - 对接Supabase数据库,实现推文的发布、获取、点赞、评论等功能。
    - 构建用户个人资料页面。

4.  **集成消息系统**: 
    - 对接Sendbird SDK,实现私信聊天、会话列表、消息通知等功能。

5.  **完善DEX功能**: 
    - 集成0x API或1inch API,获取实时报价。
    - 构建交易确认界面,调用MPC钱包进行签名。

6.  **填充数据**: 
    - 对接CoinGecko或CoinMarketCap API,获取热门代币和价格数据。
    - 维护您自己的精选Dapp列表。

7.  **部署后端API**: 
    - 将 `backend_api.js` 文件部署到Vercel、Railway或您自己的服务器上。
    - 确保在生产环境中配置好数据库连接和加密密钥。

## 6. 构建与发布

当您完成开发并准备好发布时,可以使用Expo Application Services (EAS)来构建和提交您的应用到App Store和Google Play。

1.  **安装EAS CLI**: `pnpm global add eas-cli`
2.  **登录EAS**: `eas login`
3.  **配置构建**: `eas build:configure`
4.  **开始构建**: `eas build --platform all`
5.  **提交到应用商店**: `eas submit --platform all`

详细文档请参考: [https://docs.expo.dev/build/introduction/](https://docs.expo.dev/build/introduction/)

---

祝您项目顺利! 如果有任何问题,随时可以向我提问。
