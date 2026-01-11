import { KeyShare } from '../../types';

/**
 * 服务器存储服务(分片1)
 * 将密钥分片存储在BNHP服务器上
 */
class ServerStorageService {
  private readonly baseUrl: string;

  constructor() {
    // TODO: 替换为您的实际服务器URL
    this.baseUrl = process.env.EXPO_PUBLIC_API_URL || 'https://api.bnhp.app';
  }

  /**
   * 保存密钥分片到服务器
   */
  async saveKeyShare(userId: string, keyShare: KeyShare): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/keyshares`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId,
          keyShare,
        }),
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to save key share to server:', error);
      throw new Error('Server storage failed');
    }
  }

  /**
   * 从服务器读取密钥分片
   */
  async getKeyShare(userId: string): Promise<KeyShare | null> {
    try {
      const response = await fetch(`${this.baseUrl}/api/keyshares/${userId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 404) {
        return null;
      }

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }

      const data = await response.json();
      return data.keyShare;
    } catch (error) {
      console.error('Failed to get key share from server:', error);
      return null;
    }
  }

  /**
   * 删除服务器上的密钥分片
   */
  async deleteKeyShare(userId: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/keyshares/${userId}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
    } catch (error) {
      console.error('Failed to delete key share from server:', error);
      throw new Error('Server storage deletion failed');
    }
  }

  /**
   * 检查服务器上是否存在密钥分片
   */
  async hasKeyShare(userId: string): Promise<boolean> {
    const keyShare = await this.getKeyShare(userId);
    return keyShare !== null;
  }
}

export const serverStorageService = new ServerStorageService();
