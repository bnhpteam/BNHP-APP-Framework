import * as SecureStore from 'expo-secure-store';
import { KeyShare } from '../../types';

/**
 * 设备存储服务(分片2)
 * 将密钥分片存储在设备的安全存储中
 */
class DeviceStorageService {
  private static readonly KEY_SHARE_KEY = 'bnhp_device_key_share';

  /**
   * 保存密钥分片到设备
   */
  async saveKeyShare(keyShare: KeyShare): Promise<void> {
    try {
      await SecureStore.setItemAsync(
        this.KEY_SHARE_KEY,
        JSON.stringify(keyShare)
      );
    } catch (error) {
      console.error('Failed to save key share to device:', error);
      throw new Error('Device storage failed');
    }
  }

  /**
   * 从设备读取密钥分片
   */
  async getKeyShare(): Promise<KeyShare | null> {
    try {
      const keyShareStr = await SecureStore.getItemAsync(this.KEY_SHARE_KEY);
      if (!keyShareStr) {
        return null;
      }
      return JSON.parse(keyShareStr);
    } catch (error) {
      console.error('Failed to get key share from device:', error);
      return null;
    }
  }

  /**
   * 删除设备上的密钥分片
   */
  async deleteKeyShare(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(this.KEY_SHARE_KEY);
    } catch (error) {
      console.error('Failed to delete key share from device:', error);
      throw new Error('Device storage deletion failed');
    }
  }

  /**
   * 检查设备上是否存在密钥分片
   */
  async hasKeyShare(): Promise<boolean> {
    const keyShare = await this.getKeyShare();
    return keyShare !== null;
  }
}

export const deviceStorageService = new DeviceStorageService();
