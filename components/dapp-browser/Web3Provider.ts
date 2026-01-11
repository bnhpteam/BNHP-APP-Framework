/**
 * BNHP Web3 Provider
 * 
 * 基于Trust Wallet的trust-web3-provider和MetaMask的实现
 * 为Dapp浏览器提供window.ethereum对象
 */

export interface ProviderConfig {
  rpcUrl: string;
  chainId: number;
  address: string;
  onSignRequest: (method: string, params: any[]) => Promise<any>;
}

export interface RequestArguments {
  method: string;
  params?: any[];
}

export class BNHPWeb3Provider {
  private rpcUrl: string;
  private chainId: number;
  private address: string;
  private onSignRequest: (method: string, params: any[]) => Promise<any>;
  private requestId: number = 0;
  private pendingRequests: Map<number, { resolve: Function; reject: Function }> = new Map();

  // EIP-1193标准属性
  public isMetaMask: boolean = true; // 伪装成MetaMask以兼容更多Dapp
  public isBNHP: boolean = true; // BNHP标识
  public chainId: string;
  public selectedAddress: string | null;

  constructor(config: ProviderConfig) {
    this.rpcUrl = config.rpcUrl;
    this.chainId = config.chainId;
    this.address = config.address;
    this.onSignRequest = config.onSignRequest;
    
    // 设置EIP-1193标准属性
    this.chainId = `0x${config.chainId.toString(16)}`;
    this.selectedAddress = config.address;

    // 监听来自React Native的响应
    this.setupMessageListener();
  }

  /**
   * EIP-1193标准方法: request
   * 这是Dapp与钱包交互的核心方法
   */
  async request(args: RequestArguments): Promise<any> {
    const { method, params = [] } = args;

    console.log(`[BNHP Provider] Request: ${method}`, params);

    switch (method) {
      // 账户相关
      case 'eth_requestAccounts':
      case 'eth_accounts':
        return [this.address];

      // 链ID
      case 'eth_chainId':
        return this.chainId;

      // 网络版本
      case 'net_version':
        return this.chainId;

      // 余额查询(通过RPC)
      case 'eth_getBalance':
        return this.rpcRequest(method, params);

      // 交易相关(需要用户签名)
      case 'eth_sendTransaction':
        return this.handleSendTransaction(params[0]);

      case 'eth_signTransaction':
        return this.handleSignTransaction(params[0]);

      // 消息签名(需要用户签名)
      case 'personal_sign':
        return this.handlePersonalSign(params);

      case 'eth_sign':
        return this.handleEthSign(params);

      case 'eth_signTypedData':
      case 'eth_signTypedData_v3':
      case 'eth_signTypedData_v4':
        return this.handleSignTypedData(method, params);

      // 添加/切换网络
      case 'wallet_addEthereumChain':
        return this.handleAddChain(params[0]);

      case 'wallet_switchEthereumChain':
        return this.handleSwitchChain(params[0]);

      // 其他方法通过RPC节点处理
      default:
        return this.rpcRequest(method, params);
    }
  }

  /**
   * 处理发送交易请求
   */
  private async handleSendTransaction(tx: any): Promise<string> {
    console.log('[BNHP Provider] Send Transaction:', tx);

    // 向React Native发送签名请求
    const signedTx = await this.sendToNative('eth_sendTransaction', [tx]);

    // 发送已签名的交易到RPC节点
    const txHash = await this.rpcRequest('eth_sendRawTransaction', [signedTx]);

    return txHash;
  }

  /**
   * 处理签名交易请求(不广播)
   */
  private async handleSignTransaction(tx: any): Promise<string> {
    console.log('[BNHP Provider] Sign Transaction:', tx);

    // 向React Native发送签名请求
    const signedTx = await this.sendToNative('eth_signTransaction', [tx]);

    return signedTx;
  }

  /**
   * 处理个人签名请求
   */
  private async handlePersonalSign(params: any[]): Promise<string> {
    const [message, address] = params;
    console.log('[BNHP Provider] Personal Sign:', message, address);

    // 向React Native发送签名请求
    const signature = await this.sendToNative('personal_sign', [message, address]);

    return signature;
  }

  /**
   * 处理eth_sign请求
   */
  private async handleEthSign(params: any[]): Promise<string> {
    const [address, message] = params;
    console.log('[BNHP Provider] Eth Sign:', address, message);

    // 向React Native发送签名请求
    const signature = await this.sendToNative('eth_sign', [address, message]);

    return signature;
  }

  /**
   * 处理类型化数据签名请求(EIP-712)
   */
  private async handleSignTypedData(method: string, params: any[]): Promise<string> {
    console.log(`[BNHP Provider] ${method}:`, params);

    // 向React Native发送签名请求
    const signature = await this.sendToNative(method, params);

    return signature;
  }

  /**
   * 处理添加链请求
   */
  private async handleAddChain(chainParams: any): Promise<null> {
    console.log('[BNHP Provider] Add Chain:', chainParams);

    // 向React Native发送请求,弹出用户确认界面
    await this.sendToNative('wallet_addEthereumChain', [chainParams]);

    return null;
  }

  /**
   * 处理切换链请求
   */
  private async handleSwitchChain(chainParams: any): Promise<null> {
    console.log('[BNHP Provider] Switch Chain:', chainParams);

    // 向React Native发送请求,弹出用户确认界面
    await this.sendToNative('wallet_switchEthereumChain', [chainParams]);

    // 更新当前chainId
    this.chainId = chainParams.chainId;

    // 触发chainChanged事件
    this.emit('chainChanged', chainParams.chainId);

    return null;
  }

  /**
   * 向React Native发送消息(请求签名或其他操作)
   */
  private async sendToNative(method: string, params: any[]): Promise<any> {
    return new Promise((resolve, reject) => {
      const id = ++this.requestId;

      // 保存pending request
      this.pendingRequests.set(id, { resolve, reject });

      // 构造消息
      const message = {
        id,
        method,
        params,
        timestamp: Date.now()
      };

      // 发送到React Native
      // iOS
      if ((window as any).webkit?.messageHandlers?.bnhpWeb3) {
        (window as any).webkit.messageHandlers.bnhpWeb3.postMessage(JSON.stringify(message));
      }
      // Android
      else if ((window as any).ReactNativeWebView) {
        (window as any).ReactNativeWebView.postMessage(JSON.stringify(message));
      }
      else {
        reject(new Error('BNHP Provider not available'));
      }

      // 设置超时(30秒)
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error('Request timeout'));
        }
      }, 30000);
    });
  }

  /**
   * 监听来自React Native的响应
   */
  private setupMessageListener() {
    if (typeof window !== 'undefined') {
      window.addEventListener('message', (event: MessageEvent) => {
        try {
          const response = JSON.parse(event.data);
          const { id, result, error } = response;

          const pending = this.pendingRequests.get(id);
          if (pending) {
            this.pendingRequests.delete(id);

            if (error) {
              pending.reject(new Error(error.message || 'Unknown error'));
            } else {
              pending.resolve(result);
            }
          }
        } catch (err) {
          console.error('[BNHP Provider] Failed to parse message:', err);
        }
      });
    }
  }

  /**
   * 通过RPC节点发送请求
   */
  private async rpcRequest(method: string, params: any[]): Promise<any> {
    const response = await fetch(this.rpcUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: ++this.requestId,
        method,
        params,
      }),
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    return data.result;
  }

  /**
   * EIP-1193事件系统
   */
  private listeners: Map<string, Function[]> = new Map();

  on(event: string, listener: Function) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(listener);
  }

  removeListener(event: string, listener: Function) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      const index = eventListeners.indexOf(listener);
      if (index > -1) {
        eventListeners.splice(index, 1);
      }
    }
  }

  emit(event: string, ...args: any[]) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(listener => listener(...args));
    }
  }

  /**
   * 兼容旧版API
   */
  send(method: string, params: any[]): Promise<any> {
    return this.request({ method, params });
  }

  sendAsync(payload: any, callback: Function) {
    this.request({ method: payload.method, params: payload.params })
      .then(result => callback(null, { id: payload.id, jsonrpc: '2.0', result }))
      .catch(error => callback(error, null));
  }
}

/**
 * 生成注入脚本
 * 这个脚本会在WebView加载时注入,创建window.ethereum对象
 */
export function generateInjectedScript(config: ProviderConfig): string {
  return `
    (function() {
      // 将Provider类定义注入到页面
      ${BNHPWeb3Provider.toString()}

      // 创建Provider实例
      const provider = new BNHPWeb3Provider(${JSON.stringify(config)});

      // 注入到window对象
      window.ethereum = provider;
      window.web3 = { currentProvider: provider };

      // 触发ethereum#initialized事件
      window.dispatchEvent(new Event('ethereum#initialized'));

      console.log('[BNHP] Web3 Provider injected successfully');
    })();
  `;
}
