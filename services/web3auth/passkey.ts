import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import { PasskeyCredential } from '../../types';

/**
 * Passkey服务
 * 用于管理Passkey凭证,作为MPC钱包的第三个分片
 */
class PasskeyService {
  private static readonly PASSKEY_KEY = 'bnhp_passkey_credential';

  /**
   * 创建Passkey凭证
   * 注意: 这是一个简化的实现
   * 在生产环境中,应该使用真正的WebAuthn API
   */
  async createPasskey(username: string): Promise<PasskeyCredential> {
    try {
      // 生成随机的公钥(模拟Passkey)
      // 在真实环境中,这应该通过WebAuthn API完成
      const publicKey = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${username}-${Date.now()}-${Math.random()}`
      );

      const credential: PasskeyCredential = {
        id: await Crypto.randomUUID(),
        publicKey,
        createdAt: new Date().toISOString(),
      };

      // 将凭证存储在设备的安全存储中
      await SecureStore.setItemAsync(
        this.PASSKEY_KEY,
        JSON.stringify(credential)
      );

      return credential;
    } catch (error) {
      console.error('Failed to create passkey:', error);
      throw new Error('Passkey creation failed');
    }
  }

  /**
   * 获取Passkey凭证
   */
  async getPasskey(): Promise<PasskeyCredential | null> {
    try {
      const credentialStr = await SecureStore.getItemAsync(this.PASSKEY_KEY);
      if (!credentialStr) {
        return null;
      }
      return JSON.parse(credentialStr);
    } catch (error) {
      console.error('Failed to get passkey:', error);
      return null;
    }
  }

  /**
   * 验证Passkey
   * 注意: 这是一个简化的实现
   * 在生产环境中,应该使用真正的WebAuthn验证流程
   */
  async verifyPasskey(): Promise<boolean> {
    try {
      const credential = await this.getPasskey();
      return credential !== null;
    } catch (error) {
      console.error('Failed to verify passkey:', error);
      return false;
    }
  }

  /**
   * 删除Passkey凭证
   */
  async deletePasskey(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.PASSKEY_KEY);
    } catch (error) {
      console.error('Failed to delete passkey:', error);
      throw new Error('Passkey deletion failed');
    }
  }

  /**
   * 使用Passkey签名数据
   * 这将用于MPC钱包的签名过程
   */
  async signWithPasskey(data: string): Promise<string> {
    try {
      const credential = await this.getPasskey();
      if (!credential) {
        throw new Error('No passkey found');
      }

      // 在真实环境中,这应该使用设备的安全芯片进行签名
      // 这里我们使用公钥和数据生成一个模拟签名
      const signature = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${credential.publicKey}-${data}`
      );

      return signature;
    } catch (error) {
      console.error('Failed to sign with passkey:', error);
      throw new Error('Passkey signing failed');
    }
  }

  /**
   * 生成密钥分片(用于MPC)
   * 这个分片将与服务器分片和设备分片一起使用
   */
  async generateKeyShare(seed: string): Promise<string> {
    try {
      const credential = await this.getPasskey();
      if (!credential) {
        throw new Error('No passkey found');
      }

      // 使用Passkey公钥和种子生成密钥分片
      const keyShare = await Crypto.digestStringAsync(
        Crypto.CryptoDigestAlgorithm.SHA256,
        `${credential.publicKey}-${seed}-keyshare`
      );

      return keyShare;
    } catch (error) {
      console.error('Failed to generate key share:', error);
      throw new Error('Key share generation failed');
    }
  }
}

export const passkeyService = new PasskeyService();
