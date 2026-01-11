import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * DEX交易页面
 * TODO: 集成OKX DEX或其他DEX聚合器
 */
export default function DexScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white items-center justify-center">
      <Text className="text-xl font-bold">DEX 交易</Text>
      <Text className="text-gray-500 mt-2">即将上线</Text>
    </SafeAreaView>
  );
}
