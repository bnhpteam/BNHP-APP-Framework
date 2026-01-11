/**
 * BNHP Multi-Chain Wallet Service
 * 
 * 基于OKX js-wallet-sdk实现多链支持
 */

import { EthWallet } from '@okxweb3/coin-ethereum';
import { BtcWallet } from '@okxweb3/coin-bitcoin';
import { BaseWallet } from '@okxweb3/coin-base';

export interface ChainConfig {
  name: string;
  chainId: number;
  symbol: string;
  decimals: number;
  rpcUrl: string;
  explorerUrl: string;
}

export interface WalletAddress {
  chain: string;
  address: string;
  derivationPath: string;
}

export class MultiChainWallet {
  private privateKey: string;
  private ethWallet: EthWallet;
  private btcWallet: BtcWallet;
  private baseWallet: BaseWallet;

  constructor(privateKey: string) {
    this.privateKey = privateKey;
    this.ethWallet = new EthWallet();
    this.btcWallet = new BtcWallet();
    this.baseWallet = new BaseWallet();
  }

  /**
   * 获取以太坊地址
   */
  async getEthereumAddress(): Promise<string> {
    try {
      const address = await this.ethWallet.getNewAddress({
        privateKey: this.privateKey
      });
      return address.address;
    } catch (error) {
      console.error('[MultiChainWallet] Error getting Ethereum address:', error);
      throw error;
    }
  }

  /**
   * 获取比特币地址
   */
  async getBitcoinAddress(): Promise<string> {
    try {
      const address = await this.btcWallet.getNewAddress({
        privateKey: this.privateKey,
        addressType: 'segwit_native' // bc1开头的原生隔离见证地址
      });
      return address.address;
    } catch (error) {
      console.error('[MultiChainWallet] Error getting Bitcoin address:', error);
      throw error;
    }
  }

  /**
   * 获取Base链地址(与以太坊相同)
   */
  async getBaseAddress(): Promise<string> {
    try {
      const address = await this.baseWallet.getNewAddress({
        privateKey: this.privateKey
      });
      return address.address;
    } catch (error) {
      console.error('[MultiChainWallet] Error getting Base address:', error);
      throw error;
    }
  }

  /**
   * 获取所有链的地址
   */
  async getAllAddresses(): Promise<WalletAddress[]> {
    const addresses: WalletAddress[] = [];

    try {
      // 以太坊
      const ethAddress = await this.getEthereumAddress();
      addresses.push({
        chain: 'Ethereum',
        address: ethAddress,
        derivationPath: "m/44'/60'/0'/0/0"
      });

      // 比特币
      const btcAddress = await this.getBitcoinAddress();
      addresses.push({
        chain: 'Bitcoin',
        address: btcAddress,
        derivationPath: "m/84'/0'/0'/0/0"
      });

      // Base
      const baseAddress = await this.getBaseAddress();
      addresses.push({
        chain: 'Base',
        address: baseAddress,
        derivationPath: "m/44'/60'/0'/0/0"
      });

      // TODO: 添加更多链的支持
      // - BSC (Binance Smart Chain)
      // - Polygon
      // - Arbitrum
      // - Optimism
      // - Solana
      // 等等...

      return addresses;
    } catch (error) {
      console.error('[MultiChainWallet] Error getting all addresses:', error);
      throw error;
    }
  }

  /**
   * 签名以太坊交易
   */
  async signEthereumTransaction(tx: any): Promise<string> {
    try {
      const signedTx = await this.ethWallet.signTransaction({
        privateKey: this.privateKey,
        data: tx
      });
      return signedTx;
    } catch (error) {
      console.error('[MultiChainWallet] Error signing Ethereum transaction:', error);
      throw error;
    }
  }

  /**
   * 签名比特币交易
   */
  async signBitcoinTransaction(tx: any): Promise<string> {
    try {
      const signedTx = await this.btcWallet.signTransaction({
        privateKey: this.privateKey,
        data: tx
      });
      return signedTx;
    } catch (error) {
      console.error('[MultiChainWallet] Error signing Bitcoin transaction:', error);
      throw error;
    }
  }

  /**
   * 签名Base链交易
   */
  async signBaseTransaction(tx: any): Promise<string> {
    try {
      const signedTx = await this.baseWallet.signTransaction({
        privateKey: this.privateKey,
        data: tx
      });
      return signedTx;
    } catch (error) {
      console.error('[MultiChainWallet] Error signing Base transaction:', error);
      throw error;
    }
  }

  /**
   * 签名消息(以太坊格式)
   */
  async signMessage(message: string): Promise<string> {
    try {
      const signature = await this.ethWallet.signMessage({
        privateKey: this.privateKey,
        data: {
          message: message
        }
      });
      return signature;
    } catch (error) {
      console.error('[MultiChainWallet] Error signing message:', error);
      throw error;
    }
  }

  /**
   * 验证地址格式
   */
  async validateAddress(chain: string, address: string): Promise<boolean> {
    try {
      switch (chain.toLowerCase()) {
        case 'ethereum':
        case 'eth':
          return await this.ethWallet.validAddress({ address });
        
        case 'bitcoin':
        case 'btc':
          return await this.btcWallet.validAddress({ address });
        
        case 'base':
          return await this.baseWallet.validAddress({ address });
        
        default:
          return false;
      }
    } catch (error) {
      console.error('[MultiChainWallet] Error validating address:', error);
      return false;
    }
  }

  /**
   * 获取支持的链列表
   */
  getSupportedChains(): ChainConfig[] {
    return [
      {
        name: 'Ethereum',
        chainId: 1,
        symbol: 'ETH',
        decimals: 18,
        rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY',
        explorerUrl: 'https://etherscan.io'
      },
      {
        name: 'Bitcoin',
        chainId: 0, // Bitcoin没有chainId概念
        symbol: 'BTC',
        decimals: 8,
        rpcUrl: 'https://blockstream.info/api',
        explorerUrl: 'https://blockstream.info'
      },
      {
        name: 'Base',
        chainId: 8453,
        symbol: 'ETH',
        decimals: 18,
        rpcUrl: 'https://mainnet.base.org',
        explorerUrl: 'https://basescan.org'
      },
      {
        name: 'Binance Smart Chain',
        chainId: 56,
        symbol: 'BNB',
        decimals: 18,
        rpcUrl: 'https://bsc-dataseed.binance.org',
        explorerUrl: 'https://bscscan.com'
      },
      {
        name: 'Polygon',
        chainId: 137,
        symbol: 'MATIC',
        decimals: 18,
        rpcUrl: 'https://polygon-rpc.com',
        explorerUrl: 'https://polygonscan.com'
      },
      {
        name: 'Arbitrum',
        chainId: 42161,
        symbol: 'ETH',
        decimals: 18,
        rpcUrl: 'https://arb1.arbitrum.io/rpc',
        explorerUrl: 'https://arbiscan.io'
      },
      {
        name: 'Optimism',
        chainId: 10,
        symbol: 'ETH',
        decimals: 18,
        rpcUrl: 'https://mainnet.optimism.io',
        explorerUrl: 'https://optimistic.etherscan.io'
      }
    ];
  }
}

/**
 * 从助记词创建多链钱包
 */
export async function createMultiChainWalletFromMnemonic(mnemonic: string): Promise<MultiChainWallet> {
  // TODO: 使用BIP39从助记词派生私钥
  // 这里需要集成bip39和bip32库
  
  // 临时实现: 直接使用助记词作为私钥(不安全,仅用于演示)
  const privateKey = mnemonic; // 实际应该从助记词派生
  
  return new MultiChainWallet(privateKey);
}

/**
 * 从私钥创建多链钱包
 */
export function createMultiChainWalletFromPrivateKey(privateKey: string): MultiChainWallet {
  return new MultiChainWallet(privateKey);
}
