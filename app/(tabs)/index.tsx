import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Post } from '../../types';

/**
 * 首页(推文)页面
 * 类似Twitter/Base APP的社交feed
 */
export default function HomeScreen() {
  const [activeTab, setActiveTab] = useState<'recommend' | 'following' | 'all'>('recommend');
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // 模拟推文数据
  const mockPosts: Post[] = [
    {
      id: '1',
      authorId: 'user1',
      author: {
        id: 'user1',
        username: '@alice',
        displayName: 'Alice',
        avatar: 'https://i.pravatar.cc/150?img=1',
        walletAddress: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      },
      content: 'Just discovered an amazing new DeFi protocol! 🚀 #Web3 #DeFi',
      likes: 42,
      comments: 8,
      reposts: 5,
      createdAt: '2026-01-11T10:30:00Z',
      isLiked: false,
      isReposted: false,
    },
    {
      id: '2',
      authorId: 'user2',
      author: {
        id: 'user2',
        username: '@bob',
        displayName: 'Bob',
        avatar: 'https://i.pravatar.cc/150?img=2',
        walletAddress: '0x8ba1f109551bD432803012645Ac136ddd64DBA72',
        createdAt: '2026-01-01',
        updatedAt: '2026-01-01',
      },
      content: 'GM! Ready for another day in crypto 💪',
      likes: 128,
      comments: 23,
      reposts: 15,
      createdAt: '2026-01-11T09:15:00Z',
      isLiked: true,
      isReposted: false,
    },
  ];

  const onRefresh = () => {
    setRefreshing(true);
    // TODO: 从后端获取最新推文
    setTimeout(() => setRefreshing(false), 1000);
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* 顶部导航栏 */}
      <View className="px-4 py-3 border-b border-gray-200">
        <View className="flex-row items-center justify-between mb-3">
          <Image
            source={require('../../assets/icon.png')}
            className="w-8 h-8"
          />
          <TouchableOpacity>
            <Ionicons name="add-circle-outline" size={28} color="#f0740a" />
          </TouchableOpacity>
        </View>

        {/* 搜索栏 */}
        <View className="flex-row items-center bg-gray-100 rounded-full px-4 py-2">
          <Ionicons name="search" size={18} color="#666" />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="搜索推文、用户..."
            className="flex-1 ml-2 text-sm"
          />
        </View>
      </View>

      {/* 标签栏 */}
      <View className="flex-row border-b border-gray-200">
        <TouchableOpacity
          onPress={() => setActiveTab('recommend')}
          className={`flex-1 py-3 ${
            activeTab === 'recommend' ? 'border-b-2 border-primary-500' : ''
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              activeTab === 'recommend' ? 'text-primary-500' : 'text-gray-500'
            }`}
          >
            推荐
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('following')}
          className={`flex-1 py-3 ${
            activeTab === 'following' ? 'border-b-2 border-primary-500' : ''
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              activeTab === 'following' ? 'text-primary-500' : 'text-gray-500'
            }`}
          >
            关注
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('all')}
          className={`flex-1 py-3 ${
            activeTab === 'all' ? 'border-b-2 border-primary-500' : ''
          }`}
        >
          <Text
            className={`text-center font-semibold ${
              activeTab === 'all' ? 'text-primary-500' : 'text-gray-500'
            }`}
          >
            全部
          </Text>
        </TouchableOpacity>
      </View>

      {/* 推文列表 */}
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {mockPosts.map((post) => (
          <View key={post.id} className="px-4 py-3 border-b border-gray-100">
            {/* 用户信息 */}
            <View className="flex-row items-center mb-2">
              <Image
                source={{ uri: post.author.avatar }}
                className="w-10 h-10 rounded-full"
              />
              <View className="flex-1 ml-3">
                <Text className="font-semibold text-sm">
                  {post.author.displayName}
                </Text>
                <Text className="text-gray-500 text-xs">
                  {post.author.username} · {new Date(post.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              <TouchableOpacity>
                <Ionicons name="ellipsis-horizontal" size={20} color="#666" />
              </TouchableOpacity>
            </View>

            {/* 推文内容 */}
            <Text className="text-sm mb-3">{post.content}</Text>

            {/* 互动按钮 */}
            <View className="flex-row items-center justify-between">
              <TouchableOpacity className="flex-row items-center">
                <Ionicons name="chatbubble-outline" size={18} color="#666" />
                <Text className="ml-1 text-xs text-gray-500">{post.comments}</Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-row items-center">
                <Ionicons name="repeat-outline" size={18} color="#666" />
                <Text className="ml-1 text-xs text-gray-500">{post.reposts}</Text>
              </TouchableOpacity>
              <TouchableOpacity className="flex-row items-center">
                <Ionicons
                  name={post.isLiked ? 'heart' : 'heart-outline'}
                  size={18}
                  color={post.isLiked ? '#f0740a' : '#666'}
                />
                <Text className="ml-1 text-xs text-gray-500">{post.likes}</Text>
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="share-outline" size={18} color="#666" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}
