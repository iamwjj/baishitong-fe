import { Text, View } from "@tarojs/components";

export default function FeedPage() {
  return (
    <View className="bst-page">
      <View className="bst-shell-placeholder">
        <View className="bst-shell-title">首页设计稿待确认</View>
        <Text className="bst-shell-desc">
          这里会在确认设计稿后实现顺风车信息流。当前页面仅用于保证 Taro 框架可运行。
        </Text>
      </View>
    </View>
  );
}
