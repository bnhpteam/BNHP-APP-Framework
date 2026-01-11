# BNHP - Continuing Development Guide

This document outlines the steps to continue the development of the BNHP Web3 Super App.

## 1. Environment Setup

### 1.1. Prerequisites

- Node.js 22+
- pnpm (recommended) or npm
- Expo Go app (for mobile preview)
- iOS or Android simulator (optional)

### 1.2. Install Dependencies

```bash
cd BNHP-APP-Test
pnpm install
```

### 1.3. Configure Environment Variables

Create a `.env` file in the project root:

```env
# Web3Auth Config
WEB3AUTH_CLIENT_ID=your_web3auth_client_id

# Supabase Config
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key

# Backend API URL
BACKEND_API_URL=http://localhost:3000

# Infura Config (for Ethereum RPC)
INFURA_PROJECT_ID=your_infura_project_id

# 0x Protocol API Key (for DEX)
ZEROX_API_KEY=your_0x_api_key
```

### 1.4. Get API Keys

- **Web3Auth**: [https://dashboard.web3auth.io/](https://dashboard.web3auth.io/)
- **Supabase**: [https://supabase.com/](https://supabase.com/)
- **Infura**: [https://infura.io/](https://infura.io/)
- **0x Protocol**: [https://0x.org/docs/introduction/getting-started](https://0x.org/docs/introduction/getting-started)

## 2. Running the App

### 2.1. Start the Backend Server

```bash
# Install backend dependencies
cd BNHP-APP-Test
npm install --prefix . -f backend_package.json

# Start Redis (local development)
# Mac: brew services start redis
# Ubuntu: sudo systemctl start redis
# Or use Docker: docker run -d -p 6379:6379 redis

# Start the backend server
node backend_api.js
```

### 2.2. Start the Frontend App

```bash
pnpm start
```

This will start the Expo development server and show a QR code.

### 2.3. Preview on Mobile

1. Install the Expo Go app on your phone.
2. Scan the QR code from the terminal.
3. The app will load and run on your phone with live reloading.

## 3. Development Workflow

### 3.1. Phase 1: Complete Core Features

- **Authentication**: Integrate Supabase Auth for full user registration and login.
- **MPC Wallet**: Implement the full MPC wallet logic using Web3Auth SDK.
- **Social Features**: Build out the tweet feed, posting, and interaction features using Supabase.
- **Messaging**: Integrate the WebSocket client with the UI to create a functional chat.
- **DEX**: Integrate the 0x Protocol API to get quotes and build the swap interface.

### 3.2. Phase 2: UI/UX Enhancement

- Refine the UI of all screens, taking inspiration from BlueWallet and Twitter.
- Add loading states, animations, and smooth transitions.
- Improve the Dapp browser user experience.

### 3.3. Phase 3: Security Audit

- Audit the MPC wallet key share storage and recovery logic.
- Audit the Dapp browser signing flow.
- Perform penetration testing on the backend API.

### 3.4. Phase 4: Build and Release

- Use Expo Application Services (EAS) to build the app for iOS and Android.
- Submit the app to the App Store and Google Play.

```bash
# Install EAS CLI
pnpm global add eas-cli

# Login to EAS
eas login

# Configure build
eas build:configure

# Start build
eas build --platform all

# Submit to app stores
eas submit --platform all
```

For detailed documentation, refer to the official docs of the respective services.
