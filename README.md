# BNHP APP Framework

BNHP Web3 Super App - 融合社交、钱包与交易的下一代Web3应用框架

> **⚠️ 重要提示**: 这是一个公开的展示仓库,仅用于展示项目框架和技术架构。所有API密钥和敏感配置已被移除。如需运行此项目,请参考下方的配置说明。

## 项目简介

本项目是一个基于React Native + Expo构建的Web3超级应用框架,旨在将社交、数字资产管理和去中心化交易无缝整合,为用户提供一站式的Web3体验。

## 核心功能

- **社交网络** - 类似Twitter的推文系统,支持关注、点赞、评论
- **MPC无私钥钱包** - 采用三分片存储(服务器+设备+Passkey),无需助记词
- **多链支持** - 支持Ethereum、Bitcoin、Base等多条区块链
- **DEX聚合交易** - 集成去中心化交易所,支持代币兑换
- **Dapp浏览器** - 内置浏览器,可直接访问Web3应用
- **即时通讯** - 基于WebSocket的实时消息系统

## 技术架构

| 技术层 | 选型 |
|:---|:---|
| 前端框架 | React Native + Expo |
| UI库 | NativeWind (TailwindCSS) |
| 状态管理 | React Hooks |
| 导航 | React Navigation |
| MPC钱包 | Web3Auth Core Kit |
| 多链支持 | OKX js-wallet-sdk |
| Dapp交互 | react-native-webview |
| DEX聚合 | 0x Protocol API |
| 后端数据库 | Supabase (PostgreSQL) |
| 消息系统 | WebSocket + Redis |

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/bnhpteam/BNHP-APP-Framework.git
cd BNHP-APP-Framework
```

### 2. 安装依赖

```bash
pnpm install
```

### 3. 配置环境变量

复制 `.env.example` 为 `.env`,并填入您自己的API密钥:

```bash
cp .env.example .env
cp backend/.env.example backend/.env
```

然后编辑 `.env` 文件,填入以下服务的API密钥:
- **Supabase**: 数据库和用户认证
- **Web3Auth**: MPC无私钥钱包
- **0x Protocol**: DEX聚合API

### 4. 启动开发服务器

```bash
pnpm start
```

### 5. 在手机上预览

1. 在手机上安装 [Expo Go](https://expo.dev/client) 应用
2. 扫描终端中显示的二维码
3. 开始体验!

## 项目结构

```
BNHP-APP-Framework/
├── app/                    # 应用页面
│   ├── (auth)/            # 认证相关页面
│   ├── (tabs)/            # 主导航栏页面
│   └── dapp-browser.tsx   # Dapp浏览器
├── components/            # 可复用组件
├── services/              # 业务逻辑服务
│   ├── auth/             # 认证服务
│   ├── database/         # 数据库服务
│   ├── messaging/        # 消息服务
│   ├── storage/          # 密钥分片存储
│   ├── wallet/           # 钱包服务
│   └── web3auth/         # Web3Auth集成
├── backend/               # 后端服务
│   ├── index.js          # 后端API入口
│   └── package.json      # 后端依赖
└── types/                 # TypeScript类型定义
```

## 许可证

MIT License - 仅供学习和参考使用

---

**注意**: 在生产环境中使用前,请确保进行充分的安全审计和测试。
