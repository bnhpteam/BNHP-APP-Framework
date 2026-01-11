import { useState, useCallback } from 'react';
import { useRouter } from 'expo-router';

/**
 * Dapp浏览器Hook
 * 管理Dapp浏览器的状态和操作
 */
export function useDappBrowser() {
  const router = useRouter();
  const [history, setHistory] = useState<string[]>([]);

  /**
   * 打开Dapp
   */
  const openDapp = useCallback((url: string) => {
    // 添加到历史记录
    setHistory((prev) => [...prev, url]);

    // 导航到Dapp浏览器页面
    router.push({
      pathname: '/dapp-browser',
      params: { url },
    });
  }, [router]);

  /**
   * 获取浏览历史
   */
  const getHistory = useCallback(() => {
    return history;
  }, [history]);

  /**
   * 清除浏览历史
   */
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  return {
    openDapp,
    getHistory,
    clearHistory,
    history,
  };
}
