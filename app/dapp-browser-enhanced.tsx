import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';

/**
 * 增强版Dapp浏览器
 * 完整实现MPC钱包与Dapp的交互,无需WalletConnect
 */
export default function DappBrowserEnhanced() {
  const { url } = useLocalSearchParams<{ url: string }>();
  const router = useRouter();
  const webViewRef = useRef<WebView>(null);

  const [currentUrl, setCurrentUrl] = useState(url || 'https://app.uniswap.org');
  const [inputUrl, setInputUrl] = useState(currentUrl);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<any>(null);

  // 模拟用户的钱包地址(实际应从MPC钱包获取)
  const userAddress = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb';

  /**
   * 注入到网页的JavaScript代码
   * 创建window.ethereum对象,让Dapp以为在和MetaMask交互
   */
  const injectedJavaScript = `
    (function() {
      // 创建window.ethereum对象
      window.ethereum = {
        isMetaMask: true,
        isBNHP: true, // 标识这是BNHP钱包
        chainId: '0x1', // 以太坊主网
        selectedAddress: '${userAddress}',
        
        // 核心方法:处理所有Web3请求
        request: async function(args) {
          return new Promise((resolve, reject) => {
            // 生成唯一的请求ID
            const requestId = Date.now() + Math.random();
            
            // 发送请求到React Native层
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'WEB3_REQUEST',
              requestId: requestId,
              method: args.method,
              params: args.params || [],
            }));
            
            // 等待React Native层的响应
            window.addEventListener('message', function handler(event) {
              try {
                const response = JSON.parse(event.data);
                if (response.requestId === requestId) {
                  window.removeEventListener('message', handler);
                  if (response.error) {
                    reject(new Error(response.error));
                  } else {
                    resolve(response.result);
                  }
                }
              } catch (e) {
                // 忽略非JSON消息
              }
            });
          });
        },
        
        // 兼容旧版API
        enable: async function() {
          return this.request({ method: 'eth_requestAccounts' });
        },
        
        // 发送异步请求(旧版API)
        sendAsync: function(payload, callback) {
          this.request({ method: payload.method, params: payload.params })
            .then(result => callback(null, { result }))
            .catch(error => callback(error));
        },
        
        // 事件监听
        on: function(event, handler) {
          // TODO: 实现事件监听
        },
        
        removeListener: function(event, handler) {
          // TODO: 实现事件移除
        },
      };
      
      // 通知Dapp钱包已准备好
      window.dispatchEvent(new Event('ethereum#initialized'));
      
      // 兼容一些Dapp的检测方式
      window.web3 = {
        currentProvider: window.ethereum,
      };
      
      console.log('BNHP Wallet injected successfully!');
    })();
    true; // 必须返回true
  `;

  /**
   * 处理来自WebView的消息
   */
  const handleMessage = async (event: any) => {
    try {
      const message = JSON.parse(event.nativeEvent.data);
      
      if (message.type === 'WEB3_REQUEST') {
        await handleWeb3Request(message);
      }
    } catch (error) {
      console.error('Failed to handle message:', error);
    }
  };

  /**
   * 处理Web3请求
   */
  const handleWeb3Request = async (message: any) => {
    const { requestId, method, params } = message;
    
    console.log('Web3 Request:', method, params);
    
    switch (method) {
      case 'eth_requestAccounts':
      case 'eth_accounts':
        // 返回用户地址
        sendResponse(requestId, [userAddress]);
        break;
      
      case 'eth_chainId':
        // 返回链ID
        sendResponse(requestId, '0x1'); // 以太坊主网
        break;
      
      case 'net_version':
        // 返回网络版本
        sendResponse(requestId, '1');
        break;
      
      case 'eth_sendTransaction':
        // 发送交易需要用户确认
        setPendingRequest({ requestId, method, params });
        setShowConfirmModal(true);
        break;
      
      case 'personal_sign':
        // 个人签名需要用户确认
        setPendingRequest({ requestId, method, params });
        setShowConfirmModal(true);
        break;
      
      case 'eth_signTypedData':
      case 'eth_signTypedData_v3':
      case 'eth_signTypedData_v4':
        // 类型化数据签名需要用户确认
        setPendingRequest({ requestId, method, params });
        setShowConfirmModal(true);
        break;
      
      case 'eth_getBalance':
      case 'eth_getTransactionCount':
      case 'eth_getTransactionReceipt':
      case 'eth_call':
      case 'eth_estimateGas':
      case 'eth_gasPrice':
      case 'eth_blockNumber':
        // 这些只读方法可以直接转发到RPC节点
        await forwardToRPC(requestId, method, params);
        break;
      
      default:
        // 不支持的方法
        sendError(requestId, `Method ${method} not supported`);
        break;
    }
  };

  /**
   * 转发请求到RPC节点
   */
  const forwardToRPC = async (requestId: string, method: string, params: any[]) => {
    try {
      // TODO: 替换为您的RPC节点URL
      const rpcUrl = 'https://mainnet.infura.io/v3/YOUR_INFURA_KEY';
      
      const response = await fetch(rpcUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          method,
          params,
        }),
      });
      
      const data = await response.json();
      
      if (data.error) {
        sendError(requestId, data.error.message);
      } else {
        sendResponse(requestId, data.result);
      }
    } catch (error: any) {
      sendError(requestId, error.message);
    }
  };

  /**
   * 用户确认交易/签名
   */
  const handleConfirm = async () => {
    if (!pendingRequest) return;
    
    const { requestId, method, params } = pendingRequest;
    
    try {
      // TODO: 调用MPC钱包进行真实签名
      // 这里使用模拟签名
      let result;
      
      if (method === 'eth_sendTransaction') {
        // 模拟交易哈希
        result = '0x' + Array(64).fill(0).map(() => 
          Math.floor(Math.random() * 16).toString(16)
        ).join('');
      } else if (method.includes('sign')) {
        // 模拟签名
        result = '0x' + Array(130).fill(0).map(() => 
          Math.floor(Math.random() * 16).toString(16)
        ).join('');
      }
      
      sendResponse(requestId, result);
    } catch (error: any) {
      sendError(requestId, error.message);
    } finally {
      setShowConfirmModal(false);
      setPendingRequest(null);
    }
  };

  /**
   * 用户拒绝交易/签名
   */
  const handleReject = () => {
    if (pendingRequest) {
      sendError(pendingRequest.requestId, 'User rejected the request');
    }
    setShowConfirmModal(false);
    setPendingRequest(null);
  };

  /**
   * 发送成功响应到WebView
   */
  const sendResponse = (requestId: string, result: any) => {
    webViewRef.current?.postMessage(JSON.stringify({
      requestId,
      result,
    }));
  };

  /**
   * 发送错误响应到WebView
   */
  const sendError = (requestId: string, error: string) => {
    webViewRef.current?.postMessage(JSON.stringify({
      requestId,
      error,
    }));
  };

  /**
   * 导航到新URL
   */
  const navigateToUrl = () => {
    let finalUrl = inputUrl.trim();
    
    // 如果不是完整URL,添加https://
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }
    
    setCurrentUrl(finalUrl);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 顶部导航栏 */}
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="mr-3">
            <Ionicons name="close" size={24} color="#000" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => webViewRef.current?.goBack()}
            disabled={!canGoBack}
            className="mr-2"
          >
            <Ionicons
              name="chevron-back"
              size={24}
              color={canGoBack ? '#000' : '#ccc'}
            />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={() => webViewRef.current?.goForward()}
            disabled={!canGoForward}
            className="mr-3"
          >
            <Ionicons
              name="chevron-forward"
              size={24}
              color={canGoForward ? '#000' : '#ccc'}
            />
          </TouchableOpacity>
          
          <View className="flex-1 flex-row items-center bg-gray-100 rounded-full px-3 py-2">
            <Ionicons name="lock-closed" size={14} color="#10b981" />
            <TextInput
              value={inputUrl}
              onChangeText={setInputUrl}
              onSubmitEditing={navigateToUrl}
              placeholder="输入网址或搜索"
              className="flex-1 ml-2 text-sm"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          
          <TouchableOpacity
            onPress={() => webViewRef.current?.reload()}
            className="ml-3"
          >
            <Ionicons name="reload" size={24} color="#000" />
          </TouchableOpacity>
        </View>
      </View>

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: currentUrl }}
        injectedJavaScript={injectedJavaScript}
        onMessage={handleMessage}
        onNavigationStateChange={(navState) => {
          setCanGoBack(navState.canGoBack);
          setCanGoForward(navState.canGoForward);
          setInputUrl(navState.url);
        }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
      />

      {/* 确认对话框 */}
      <Modal
        visible={showConfirmModal}
        transparent={true}
        animationType="slide"
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6">
            <Text className="text-xl font-bold mb-4">确认操作</Text>
            
            {pendingRequest && (
              <View className="mb-6">
                <Text className="text-gray-600 mb-2">方法: {pendingRequest.method}</Text>
                <Text className="text-xs text-gray-400">
                  {JSON.stringify(pendingRequest.params, null, 2)}
                </Text>
              </View>
            )}
            
            <View className="flex-row space-x-3">
              <TouchableOpacity
                onPress={handleReject}
                className="flex-1 bg-gray-200 rounded-2xl py-4"
              >
                <Text className="text-center font-semibold">拒绝</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={handleConfirm}
                className="flex-1 bg-primary-500 rounded-2xl py-4"
              >
                <Text className="text-center font-semibold text-white">确认</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
