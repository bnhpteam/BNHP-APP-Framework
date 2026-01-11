import React, { useState, useRef } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

/**
 * Dapp浏览器页面
 * 允许用户访问Web3 Dapp并使用MPC钱包进行签名
 */
export default function DappBrowserScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const initialUrl = params.url as string || 'https://';

  const [url, setUrl] = useState(initialUrl);
  const [currentUrl, setCurrentUrl] = useState(initialUrl);
  const [loading, setLoading] = useState(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const webViewRef = useRef<WebView>(null);

  /**
   * 处理URL提交
   */
  const handleSubmitUrl = () => {
    let finalUrl = url.trim();
    
    // 如果URL不包含协议,添加https://
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }

    setCurrentUrl(finalUrl);
  };

  /**
   * 处理导航状态变化
   */
  const handleNavigationStateChange = (navState: any) => {
    setCurrentUrl(navState.url);
    setUrl(navState.url);
    setCanGoBack(navState.canGoBack);
    setCanGoForward(navState.canGoForward);
  };

  /**
   * 注入到WebView的JavaScript代码
   * 用于拦截Web3请求并使用MPC钱包签名
   */
  const injectedJavaScript = `
    (function() {
      // 创建一个简化的Ethereum Provider
      window.ethereum = {
        isMetaMask: true,
        isBNHP: true,
        selectedAddress: null,
        chainId: '0x1', // Ethereum Mainnet
        
        // 请求账户
        request: async function(args) {
          if (args.method === 'eth_requestAccounts') {
            // 向React Native发送消息请求账户
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'eth_requestAccounts',
              id: Date.now()
            }));
            
            // 等待响应(这里简化处理)
            return new Promise((resolve) => {
              window.addEventListener('message', function handler(event) {
                const data = JSON.parse(event.data);
                if (data.type === 'eth_requestAccounts_response') {
                  window.removeEventListener('message', handler);
                  window.ethereum.selectedAddress = data.accounts[0];
                  resolve(data.accounts);
                }
              });
            });
          }
          
          if (args.method === 'eth_sendTransaction') {
            // 向React Native发送消息请求签名交易
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'eth_sendTransaction',
              id: Date.now(),
              params: args.params
            }));
            
            return new Promise((resolve, reject) => {
              window.addEventListener('message', function handler(event) {
                const data = JSON.parse(event.data);
                if (data.type === 'eth_sendTransaction_response') {
                  window.removeEventListener('message', handler);
                  if (data.error) {
                    reject(new Error(data.error));
                  } else {
                    resolve(data.txHash);
                  }
                }
              });
            });
          }
          
          // 其他方法暂不支持
          throw new Error('Method not supported: ' + args.method);
        },
        
        // 兼容旧版API
        enable: async function() {
          return this.request({ method: 'eth_requestAccounts' });
        }
      };
      
      // 通知页面Web3 Provider已准备好
      window.dispatchEvent(new Event('ethereum#initialized'));
    })();
    
    true; // 必须返回true
  `;

  /**
   * 处理来自WebView的消息
   */
  const handleMessage = (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'eth_requestAccounts') {
        handleRequestAccounts(message.id);
      } else if (message.type === 'eth_sendTransaction') {
        handleSendTransaction(message.id, message.params);
      }
    } catch (error) {
      console.error('Failed to handle message from WebView:', error);
    }
  };

  /**
   * 处理账户请求
   */
  const handleRequestAccounts = async (messageId: number) => {
    // TODO: 从MPC钱包获取账户地址
    // 这里使用模拟地址
    const accounts = ['0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'];
    
    // 发送响应回WebView
    webViewRef.current?.injectJavaScript(`
      window.dispatchEvent(new MessageEvent('message', {
        data: JSON.stringify({
          type: 'eth_requestAccounts_response',
          id: ${messageId},
          accounts: ${JSON.stringify(accounts)}
        })
      }));
      true;
    `);
  };

  /**
   * 处理发送交易请求
   */
  const handleSendTransaction = async (messageId: number, params: any) => {
    // 显示确认对话框
    Alert.alert(
      '确认交易',
      `您确定要发送这笔交易吗?\n\n接收地址: ${params[0].to}\n金额: ${params[0].value || '0'} ETH`,
      [
        {
          text: '取消',
          onPress: () => {
            // 发送错误响应
            webViewRef.current?.injectJavaScript(`
              window.dispatchEvent(new MessageEvent('message', {
                data: JSON.stringify({
                  type: 'eth_sendTransaction_response',
                  id: ${messageId},
                  error: 'User rejected transaction'
                })
              }));
              true;
            `);
          },
          style: 'cancel',
        },
        {
          text: '确认',
          onPress: async () => {
            try {
              // TODO: 使用MPC钱包签名并发送交易
              // 这里使用模拟交易哈希
              const txHash = '0x' + Math.random().toString(16).substring(2);
              
              // 发送成功响应
              webViewRef.current?.injectJavaScript(`
                window.dispatchEvent(new MessageEvent('message', {
                  data: JSON.stringify({
                    type: 'eth_sendTransaction_response',
                    id: ${messageId},
                    txHash: '${txHash}'
                  })
                }));
                true;
              `);
            } catch (error) {
              // 发送错误响应
              webViewRef.current?.injectJavaScript(`
                window.dispatchEvent(new MessageEvent('message', {
                  data: JSON.stringify({
                    type: 'eth_sendTransaction_response',
                    id: ${messageId},
                    error: 'Transaction failed'
                  })
                }));
                true;
              `);
            }
          },
        },
      ]
    );
  };

  return (
    <View className="flex-1 bg-white">
      {/* 顶部导航栏 */}
      <View className="flex-row items-center px-4 py-3 bg-white border-b border-gray-200">
        <TouchableOpacity onPress={() => router.back()} className="mr-3">
          <Ionicons name="close" size={24} color="#000" />
        </TouchableOpacity>

        <View className="flex-1 flex-row items-center bg-gray-100 rounded-lg px-3 py-2">
          <Ionicons name="search" size={18} color="#666" />
          <TextInput
            value={url}
            onChangeText={setUrl}
            onSubmitEditing={handleSubmitUrl}
            placeholder="输入网址或搜索"
            className="flex-1 ml-2 text-sm"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        </View>

        <TouchableOpacity onPress={handleSubmitUrl} className="ml-3">
          <Ionicons name="arrow-forward" size={20} color="#f0740a" />
        </TouchableOpacity>
      </View>

      {/* 浏览器控制栏 */}
      <View className="flex-row items-center justify-around px-4 py-2 bg-white border-b border-gray-200">
        <TouchableOpacity
          onPress={() => webViewRef.current?.goBack()}
          disabled={!canGoBack}
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={canGoBack ? '#000' : '#ccc'}
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => webViewRef.current?.goForward()}
          disabled={!canGoForward}
        >
          <Ionicons
            name="arrow-forward"
            size={24}
            color={canGoForward ? '#000' : '#ccc'}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => webViewRef.current?.reload()}>
          <Ionicons name="reload" size={24} color="#000" />
        </TouchableOpacity>

        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={24} color="#000" />
        </TouchableOpacity>
      </View>

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: currentUrl }}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={handleNavigationStateChange}
        onMessage={handleMessage}
        injectedJavaScript={injectedJavaScript}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View className="absolute inset-0 items-center justify-center bg-white">
            <ActivityIndicator size="large" color="#f0740a" />
          </View>
        )}
      />

      {/* 加载指示器 */}
      {loading && (
        <View className="absolute top-0 left-0 right-0 h-1 bg-primary-500" />
      )}
    </View>
  );
}
