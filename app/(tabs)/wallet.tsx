import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Asset, Transaction } from '../../types';

/**
 * 资产(钱包)页面
 * 参考OKX Wallet的资产页面设计
 */
export default function WalletScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'assets' | 'nfts' | 'history'>('assets');

  // 模拟资产数据
  const assets: Asset[] = [
    {
      symbol: 'ETH',
      name: 'Ethereum',
      balance: '1.5',
      balanceUSD: '$4,500.00',
      price: '$3,000.00',
      priceChange24h: 2.5,
      logo: 'https://cryptologos.cc/logos/ethereum-eth-logo.png',
      chainId: 1,
    },
    {
      symbol: 'USDT',
      name: 'Tether',
      balance: '10,000',
      balanceUSD: '$10,000.00',
      price: '$1.00',
      priceChange24h: 0.01,
      logo: 'https://cryptologos.cc/logos/tether-usdt-logo.png',
      chainId: 1,
    },
  ];

  // 模拟交易历史
  const transactions: Transaction[] = [
    {
      hash: '0x1234...5678',
      from: '0x742d...0bEb',
      to: '0x8ba1...DBA72',
      value: '0.5',
      symbol: 'ETH',
      timestamp: Date.now() - 3600000,
      status: 'success',
      chainId: 1,
    },
  ];

  const totalBalanceUSD = assets.reduce(
    (sum, asset) => sum + parseFloat(asset.balanceUSD.replace(/[$,]/g, '')),
    0
  );

  const onRefresh = () => {
    setRefreshing(true);
    // TODO: 从区块链获取最新资产数据
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* 顶部资产卡片 */}
        <View className="bg-gradient-to-br from-primary-500 to-primary-700 mx-4 my-4 rounded-3xl p-6">
          <View className="flex-row items-center justify-between mb-6">
            <View className="flex-row items-center">
              <View className="w-10 h-10 bg-white/20 rounded-full items-center justify-center mr-3">
                <Ionicons name="wallet" size={20} color="#fff" />
              </View>
              <View>
                <Text className="text-white/80 text-xs">总资产</Text>
                <Text className="text-white text-xs">0x742d...0bEb</Text>
              </View>
            </View>
            <TouchableOpacity>
              <Ionicons name="qr-code" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <Text className="text-white text-3xl font-bold mb-1">
            ${totalBalanceUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </Text>
          <Text className="text-white/80 text-sm">≈ {(totalBalanceUSD / 3000).toFixed(4)} ETH</Text>

          {/* 操作按钮 */}
          <View className="flex-row mt-6 space-x-3">
            <TouchableOpacity className="flex-1 bg-white/20 rounded-2xl py-3 items-center">
              <Ionicons name="arrow-up" size={20} color="#fff" />
              <Text className="text-white text-xs mt-1">发送</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-white/20 rounded-2xl py-3 items-center">
              <Ionicons name="arrow-down" size={20} color="#fff" />
              <Text className="text-white text-xs mt-1">接收</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-white/20 rounded-2xl py-3 items-center">
              <Ionicons name="swap-horizontal" size={20} color="#fff" />
              <Text className="text-white text-xs mt-1">兑换</Text>
            </TouchableOpacity>
            <TouchableOpacity className="flex-1 bg-white/20 rounded-2xl py-3 items-center">
              <Ionicons name="add" size={20} color="#fff" />
              <Text className="text-white text-xs mt-1">购买</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 标签栏 */}
        <View className="flex-row border-b border-gray-200 px-4">
          <TouchableOpacity
            onPress={() => setActiveTab('assets')}
            className={`flex-1 py-3 ${
              activeTab === 'assets' ? 'border-b-2 border-primary-500' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === 'assets' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              代币
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('nfts')}
            className={`flex-1 py-3 ${
              activeTab === 'nfts' ? 'border-b-2 border-primary-500' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === 'nfts' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              NFT
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('history')}
            className={`flex-1 py-3 ${
              activeTab === 'history' ? 'border-b-2 border-primary-500' : ''
            }`}
          >
            <Text
              className={`text-center font-semibold ${
                activeTab === 'history' ? 'text-primary-500' : 'text-gray-500'
              }`}
            >
              历史
            </Text>
          </TouchableOpacity>
        </View>

        {/* 内容区域 */}
        <View className="px-4 py-4">
          {activeTab === 'assets' && (
            <View>
              {assets.map((asset, index) => (
                <TouchableOpacity
                  key={index}
                  className="flex-row items-center py-3 border-b border-gray-100"
                >
                  <Image
                    source={{ uri: asset.logo }}
                    className="w-10 h-10 rounded-full"
                  />
                  <View className="flex-1 ml-3">
                    <Text className="font-semibold">{asset.symbol}</Text>
                    <Text className="text-xs text-gray-500">
                      {asset.balance} {asset.symbol}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="font-semibold">{asset.balanceUSD}</Text>
                    <Text
                      className={`text-xs ${
                        asset.priceChange24h > 0
                          ? 'text-green-500'
                          : 'text-red-500'
                      }`}
                    >
                      {asset.priceChange24h > 0 ? '+' : ''}
                      {asset.priceChange24h}%
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {activeTab === 'nfts' && (
            <View className="items-center justify-center py-20">
              <Ionicons name="images-outline" size={48} color="#ccc" />
              <Text className="text-gray-400 mt-4">暂无NFT</Text>
            </View>
          )}

          {activeTab === 'history' && (
            <View>
              {transactions.map((tx, index) => (
                <TouchableOpacity
                  key={index}
                  className="flex-row items-center py-3 border-b border-gray-100"
                >
                  <View className="w-10 h-10 bg-green-50 rounded-full items-center justify-center">
                    <Ionicons name="arrow-up" size={20} color="#10b981" />
                  </View>
                  <View className="flex-1 ml-3">
                    <Text className="font-semibold">发送</Text>
                    <Text className="text-xs text-gray-500">
                      {new Date(tx.timestamp).toLocaleString('zh-CN')}
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="font-semibold">
                      -{tx.value} {tx.symbol}
                    </Text>
                    <Text className="text-xs text-gray-500">{tx.status}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
