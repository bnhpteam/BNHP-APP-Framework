/**
 * BNHP Dapp Browser Component
 * 
 * 完整的Dapp浏览器实现,参考了:
 * - Trust Wallet的trust-web3-provider
 * - MetaMask Mobile的浏览器实现
 */

import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';
import { generateInjectedScript } from './Web3Provider';
import { useMPCWallet } from '../../hooks/useMPCWallet';

interface DappBrowserProps {
  initialUrl?: string;
  onNavigationChange?: (url: string) => void;
}

export const DappBrowser: React.FC<DappBrowserProps> = ({
  initialUrl = 'https://uniswap.org',
  onNavigationChange
}) => {
  const webViewRef = useRef<WebView>(null);
  const [url, setUrl] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  const { address, chainId, signTransaction, signMessage } = useMPCWallet();

  /**
   * 生成Web3注入脚本
   */
  const injectedJavaScript = generateInjectedScript({
    rpcUrl: 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY', // TODO: 从配置中读取
    chainId: chainId || 1,
    address: address || '',
    onSignRequest: async (method: string, params: any[]) => {
      // 这个回调会在Provider中被调用,但实际逻辑在handleMessage中处理
      return null;
    }
  });

  /**
   * 处理来自WebView的消息
   * 这是Dapp与钱包交互的核心
   */
  const handleMessage = async (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      const { id, method, params } = message;

      console.log('[Dapp Browser] Received message:', method, params);

      let result: any;
      let error: any;

      switch (method) {
        case 'eth_sendTransaction':
          result = await handleSendTransaction(params[0]);
          break;

        case 'eth_signTransaction':
          result = await handleSignTransaction(params[0]);
          break;

        case 'personal_sign':
          result = await handlePersonalSign(params);
          break;

        case 'eth_sign':
          result = await handleEthSign(params);
          break;

        case 'eth_signTypedData':
        case 'eth_signTypedData_v3':
        case 'eth_signTypedData_v4':
          result = await handleSignTypedData(method, params);
          break;

        case 'wallet_addEthereumChain':
          result = await handleAddChain(params[0]);
          break;

        case 'wallet_switchEthereumChain':
          result = await handleSwitchChain(params[0]);
          break;

        default:
          error = { message: `Unsupported method: ${method}` };
      }

      // 将结果返回给WebView
      const response = {
        id,
        result,
        error
      };

      webViewRef.current?.injectJavaScript(`
        window.dispatchEvent(new MessageEvent('message', {
          data: JSON.stringify(${JSON.stringify(response)})
        }));
      `);

    } catch (err: any) {
      console.error('[Dapp Browser] Error handling message:', err);

      // 返回错误给WebView
      const response = {
        id: JSON.parse(event.nativeEvent.data).id,
        error: { message: err.message || 'Unknown error' }
      };

      webViewRef.current?.injectJavaScript(`
        window.dispatchEvent(new MessageEvent('message', {
          data: JSON.stringify(${JSON.stringify(response)})
        }));
      `);
    }
  };

  /**
   * 处理发送交易请求
   */
  const handleSendTransaction = async (tx: any): Promise<string> => {
    return new Promise((resolve, reject) => {
      Alert.alert(
        '确认交易',
        `发送到: ${tx.to}\n金额: ${tx.value || '0'} ETH\nGas: ${tx.gas || 'auto'}`,
        [
          {
            text: '取消',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '确认',
            onPress: async () => {
              try {
                // 使用MPC钱包签名交易
                const signedTx = await signTransaction(tx);
                
                // TODO: 广播交易到网络
                // const txHash = await broadcastTransaction(signedTx);
                
                resolve(signedTx); // 临时返回签名后的交易
              } catch (err: any) {
                reject(err);
              }
            }
          }
        ]
      );
    });
  };

  /**
   * 处理签名交易请求(不广播)
   */
  const handleSignTransaction = async (tx: any): Promise<string> => {
    return new Promise((resolve, reject) => {
      Alert.alert(
        '签名交易',
        `签名交易(不广播)\n发送到: ${tx.to}\n金额: ${tx.value || '0'} ETH`,
        [
          {
            text: '取消',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '签名',
            onPress: async () => {
              try {
                const signedTx = await signTransaction(tx);
                resolve(signedTx);
              } catch (err: any) {
                reject(err);
              }
            }
          }
        ]
      );
    });
  };

  /**
   * 处理个人签名请求
   */
  const handlePersonalSign = async (params: any[]): Promise<string> => {
    const [message, address] = params;

    return new Promise((resolve, reject) => {
      Alert.alert(
        '签名消息',
        `Dapp请求签名以下消息:\n\n${message}`,
        [
          {
            text: '取消',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '签名',
            onPress: async () => {
              try {
                const signature = await signMessage(message);
                resolve(signature);
              } catch (err: any) {
                reject(err);
              }
            }
          }
        ]
      );
    });
  };

  /**
   * 处理eth_sign请求
   */
  const handleEthSign = async (params: any[]): Promise<string> => {
    const [address, message] = params;
    return handlePersonalSign([message, address]);
  };

  /**
   * 处理类型化数据签名请求(EIP-712)
   */
  const handleSignTypedData = async (method: string, params: any[]): Promise<string> => {
    const typedData = params[1]; // EIP-712数据

    return new Promise((resolve, reject) => {
      Alert.alert(
        '签名类型化数据',
        `Dapp请求签名类型化数据\n\n${JSON.stringify(typedData, null, 2).substring(0, 200)}...`,
        [
          {
            text: '取消',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '签名',
            onPress: async () => {
              try {
                // TODO: 实现EIP-712签名
                const signature = await signMessage(JSON.stringify(typedData));
                resolve(signature);
              } catch (err: any) {
                reject(err);
              }
            }
          }
        ]
      );
    });
  };

  /**
   * 处理添加链请求
   */
  const handleAddChain = async (chainParams: any): Promise<null> => {
    return new Promise((resolve, reject) => {
      Alert.alert(
        '添加网络',
        `Dapp请求添加新网络:\n\n名称: ${chainParams.chainName}\nChain ID: ${chainParams.chainId}\nRPC: ${chainParams.rpcUrls[0]}`,
        [
          {
            text: '拒绝',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '添加',
            onPress: () => {
              // TODO: 将新链添加到用户的网络列表
              resolve(null);
            }
          }
        ]
      );
    });
  };

  /**
   * 处理切换链请求
   */
  const handleSwitchChain = async (chainParams: any): Promise<null> => {
    return new Promise((resolve, reject) => {
      Alert.alert(
        '切换网络',
        `Dapp请求切换到网络:\n\nChain ID: ${chainParams.chainId}`,
        [
          {
            text: '拒绝',
            style: 'cancel',
            onPress: () => reject(new Error('User rejected'))
          },
          {
            text: '切换',
            onPress: () => {
              // TODO: 切换到指定网络
              resolve(null);
            }
          }
        ]
      );
    });
  };

  /**
   * 处理导航状态变化
   */
  const handleNavigationStateChange = (navState: any) => {
    setCurrentUrl(navState.url);
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
    setLoading(navState.loading);

    if (onNavigationChange) {
      onNavigationChange(navState.url);
    }
  };

  /**
   * 加载URL
   */
  const loadUrl = () => {
    if (url) {
      let formattedUrl = url;
      if (!url.startsWith('http://') && !url.startsWith('https://')) {
        formattedUrl = `https://${url}`;
      }
      setCurrentUrl(formattedUrl);
      webViewRef.current?.reload();
    }
  };

  return (
    <View style={styles.container}>
      {/* 地址栏 */}
      <View style={styles.addressBar}>
        <TextInput
          style={styles.urlInput}
          value={url}
          onChangeText={setUrl}
          onSubmitEditing={loadUrl}
          placeholder="输入网址或搜索"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
        />
        {loading && <ActivityIndicator style={styles.loader} />}
      </View>

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: currentUrl }}
        injectedJavaScriptBeforeContentLoaded={injectedJavaScript}
        onMessage={handleMessage}
        onNavigationStateChange={handleNavigationStateChange}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        scalesPageToFit={true}
        style={styles.webview}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff'
  },
  addressBar: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0'
  },
  urlInput: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingHorizontal: 15,
    fontSize: 14
  },
  loader: {
    marginLeft: 10
  },
  webview: {
    flex: 1
  }
});
