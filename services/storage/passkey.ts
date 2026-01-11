import { passkeyService } from '../web3auth/passkey';
import { KeyShare } from '../../types';

/**
 * Passkey分片存储服务(分片3)
 * 使用Passkey生成和存储密钥分片
 */
class PasskeyStorageService {
  /**
   * 使用Passkey生成密钥分片
   */
  async generateKeyShare(seed: string): Promise<KeyShare> {
    try {
      const shareData = await passkeyService.generateKeyShare(seed);
      
      const keyShare: KeyShare = {
        shareIndex: 3, // Passkey分片是第3个分片
        shareData,
        createdAt: new Date().toISOString(),
      };

      return keyShare;
    } catch (error) {
      console.error('Failed to generate key share with passkey:', error);
      throw new Error('Passkey key share generation failed');
    }
  }

  /**
   * 验证Passkey分片是否可用
   */
  async isAvailable(): Promise<boolean> {
    try {
      return await passkeyService.verifyPasskey();
    } catch (error) {
      console.error('Failed to verify passkey availability:', error);
      return false;
    }
  }

  /**
   * 使用Passkey签名数据(用于MPC签名过程)
   */
  async sign(data: string): Promise<string> {
    try {
      return await passkeyService.signWithPasskey(data);
    } catch (error) {
      console.error('Failed to sign with passkey:', error);
      throw new Error('Passkey signing failed');
    }
  }
}

export const passkeyStorageService = new PasskeyStorageService();
