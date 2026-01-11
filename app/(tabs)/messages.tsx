import React from 'react';
import { View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * 消息页面
 * TODO: 集成Sendbird或XMTP
 */
export default function MessagesScreen() {
  return (
    <SafeAreaView className="flex-1 bg-white items-center justify-center">
      <Text className="text-xl font-bold">消息</Text>
      <Text className="text-gray-500 mt-2">即将上线</Text>
    </SafeAreaView>
  );
}
