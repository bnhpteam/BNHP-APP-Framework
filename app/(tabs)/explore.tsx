import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useDappBrowser } from '../../hooks/useDappBrowser';
import { Dapp, Token } from '../../types';

/**
 * Web3探索页面
 * 包含Dapp浏览器入口、精选Dapp、热门代币等
 */
export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const { openDapp } = useDappBrowser();

  // 模拟精选Dapp数据
  const featuredDapps: Dapp[] = [
    {
      id: '1',
      name: 'Uniswap',
      description: '去中心化交易所',
      url: 'https://app.uniswap.org',
      logo: 'https://cryptologos.cc/logos/uniswap-uni-logo.png',
      category: 'DeFi',
      isFeatured: true,
    },
    {
      id: '2',
      name: 'Aave',
      description: '借贷协议',
      url: 'https://app.aave.com',
      logo: 'https://cryptologos.cc/logos/aave-aave-logo.png',
      category: 'DeFi',
      isFeatured: true,
    },
    {
      id: '3',
      name: 'OpenSea',
      description: 'NFT市场',
      url: 'https://opensea.io',
      logo: 'https://storage.googleapis.com/opensea-static/Logomark/Logomark-Blue.png',
      category: 'NFT',
      isFeatured: true,
    },
  ];

  // 模拟热门代币数据
  const trendingTokens: Token[] = [
    {
      symbol: 'PEPE',
      name: 'Pepe',
      address: '0x6982508145454Ce325dDbE47a25d4ec3d2311933',
      decimals: 18,
      logo: 'https://assets.coingecko.com/coins/images/29850/small/pepe-token.jpeg',
      chainId: 1,
      price: '$0.000012',
      priceChange24h: 15.8,
      marketCap: '$5.2B',
      volume24h: '$1.2B',
    },
    {
      symbol: 'WIF',
      name: 'dogwifhat',
      address: '0x...',
      decimals: 18,
      logo: 'https://assets.coingecko.com/coins/images/33566/small/dogwifhat.jpg',
      chainId: 1,
      price: '$2.45',
      priceChange24h: -5.2,
      marketCap: '$2.4B',
      volume24h: '$850M',
    },
  ];

  const handleSearch = () => {
    if (searchQuery.trim()) {
      // 如果是URL,直接打开浏览器
      if (searchQuery.includes('.') || searchQuery.startsWith('http')) {
        openDapp(searchQuery);
      } else {
        // 否则搜索代币/地址/Dapp
        // TODO: 实现搜索功能
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 顶部搜索栏 */}
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-3">
          <Ionicons name="search" size={20} color="#666" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            placeholder="搜索代币、地址、Dapp或输入网址"
            className="flex-1 ml-2 text-sm"
            autoCapitalize="none"
          />
        </View>
      </View>

      <ScrollView>
        {/* 精选Dapp板块 */}
        <View className="px-4 py-4">
          <Text className="text-lg font-bold mb-3">精选 Dapp</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {featuredDapps.map((dapp) => (
              <TouchableOpacity
                key={dapp.id}
                onPress={() => openDapp(dapp.url)}
                className="mr-4 w-32"
              >
                <View className="bg-gray-50 rounded-2xl p-4 items-center">
                  <Image
                    source={{ uri: dapp.logo }}
                    className="w-16 h-16 rounded-full mb-2"
                  />
                  <Text className="font-semibold text-sm text-center">
                    {dapp.name}
                  </Text>
                  <Text className="text-xs text-gray-500 text-center mt-1">
                    {dapp.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* 功能板块 */}
        <View className="px-4 py-4">
          <Text className="text-lg font-bold mb-3">功能</Text>
          <View className="flex-row flex-wrap">
            <TouchableOpacity className="w-1/4 items-center mb-4">
              <View className="w-14 h-14 bg-primary-50 rounded-2xl items-center justify-center mb-2">
                <Ionicons name="pulse" size={28} color="#f0740a" />
              </View>
              <Text className="text-xs text-center">信号</Text>
            </TouchableOpacity>

            <TouchableOpacity className="w-1/4 items-center mb-4">
              <View className="w-14 h-14 bg-primary-50 rounded-2xl items-center justify-center mb-2">
                <Ionicons name="eye" size={28} color="#f0740a" />
              </View>
              <Text className="text-xs text-center">跟踪</Text>
            </TouchableOpacity>

            <TouchableOpacity className="w-1/4 items-center mb-4">
              <View className="w-14 h-14 bg-primary-50 rounded-2xl items-center justify-center mb-2">
                <Ionicons name="rocket" size={28} color="#f0740a" />
              </View>
              <Text className="text-xs text-center">Pump</Text>
            </TouchableOpacity>

            <TouchableOpacity className="w-1/4 items-center mb-4">
              <View className="w-14 h-14 bg-primary-50 rounded-2xl items-center justify-center mb-2">
                <Ionicons name="globe" size={28} color="#f0740a" />
              </View>
              <Text className="text-xs text-center">浏览器</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 热门Meme代币 */}
        <View className="px-4 py-4">
          <Text className="text-lg font-bold mb-3">热门 Meme 代币</Text>
          {trendingTokens.map((token, index) => (
            <TouchableOpacity
              key={index}
              className="flex-row items-center py-3 border-b border-gray-100"
            >
              <Image
                source={{ uri: token.logo }}
                className="w-10 h-10 rounded-full"
              />
              <View className="flex-1 ml-3">
                <Text className="font-semibold">{token.symbol}</Text>
                <Text className="text-xs text-gray-500">{token.name}</Text>
              </View>
              <View className="items-end">
                <Text className="font-semibold">{token.price}</Text>
                <Text
                  className={`text-xs ${
                    token.priceChange24h && token.priceChange24h > 0
                      ? 'text-green-500'
                      : 'text-red-500'
                  }`}
                >
                  {token.priceChange24h && token.priceChange24h > 0 ? '+' : ''}
                  {token.priceChange24h}%
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
