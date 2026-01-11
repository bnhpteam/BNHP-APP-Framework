# BNHP-APP-Test

BNHP Web3 Super App - 融合社交、钱包与交易的下一代Web3应用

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

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm start
```

使用Expo Go应用扫描二维码即可在手机上实时预览。

详细的配置和开发步骤请参考项目文档。

## 项目结构

```
BNHP-APP-Test/
├── app/                    # 页面路由
│   ├── (tabs)/            # 底部导航栏页面
│   └── dapp-browser.tsx   # Dapp浏览器
├── components/            # UI组件
├── services/              # 业务逻辑
│   ├── web3auth/         # MPC钱包服务
│   ├── wallet/           # 多链钱包
│   ├── messaging/        # 消息系统
│   └── storage/          # 密钥存储
├── backend_api.js        # 后端API服务器
└── supabase_schema.sql   # 数据库Schema
```

## License

Private - All Rights Reserved
