// 用户类型
export interface User {
  id: string;
  username: string; // 自定义ID,如 @alice
  displayName: string;
  email?: string;
  avatar?: string;
  bio?: string;
  walletAddress: string;
  createdAt: string;
  updatedAt: string;
}

// 推文类型
export interface Post {
  id: string;
  authorId: string;
  author: User;
  content: string;
  images?: string[];
  likes: number;
  comments: number;
  reposts: number;
  createdAt: string;
  isLiked?: boolean;
  isReposted?: boolean;
}

// 评论类型
export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  author: User;
  content: string;
  likes: number;
  createdAt: string;
  isLiked?: boolean;
}

// 消息类型
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

// 对话类型
export interface Conversation {
  id: string;
  participants: User[];
  lastMessage: Message;
  unreadCount: number;
  updatedAt: string;
}

// 钱包资产类型
export interface Asset {
  symbol: string;
  name: string;
  balance: string;
  balanceUSD: string;
  price: string;
  priceChange24h: number;
  logo: string;
  chainId: number;
  contractAddress?: string;
}

// 交易类型
export interface Transaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  symbol: string;
  timestamp: number;
  status: 'pending' | 'success' | 'failed';
  chainId: number;
}

// Dapp类型
export interface Dapp {
  id: string;
  name: string;
  description: string;
  url: string;
  logo: string;
  category: string;
  isFeatured: boolean;
}

// 代币类型
export interface Token {
  symbol: string;
  name: string;
  address: string;
  decimals: number;
  logo: string;
  chainId: number;
  price?: string;
  priceChange24h?: number;
  marketCap?: string;
  volume24h?: string;
}

// 区块链类型
export interface Chain {
  id: number;
  name: string;
  symbol: string;
  rpcUrl: string;
  explorerUrl: string;
  logo: string;
}

// MPC钱包分片类型
export interface KeyShare {
  shareIndex: number;
  shareData: string;
  createdAt: string;
}

// Passkey凭证类型
export interface PasskeyCredential {
  id: string;
  publicKey: string;
  createdAt: string;
}

// 认证状态类型
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  walletAddress: string | null;
  isLoading: boolean;
}
