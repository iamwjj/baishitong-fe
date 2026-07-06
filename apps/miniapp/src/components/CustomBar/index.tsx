import Taro from "@tarojs/taro";
import { Text, View } from "@tarojs/components";
import "./index.scss";

interface CustomBarProps {
  active: "feed" | "publish" | "mine";
}

export default function CustomBar({ active }: CustomBarProps) {
    const goToFeed = () => {
        if (active !== "feed") Taro.navigateTo({ url: "/pages/feed/index" });
    };

    const goToPublish = () => {
        if (active !== "publish") Taro.navigateTo({ url: "/pages/publish/index" });
    };

    const goToMine = () => {
        if (active !== "mine") Taro.navigateTo({ url: "/pages/mine/index" });
    };

    return (
        <View className="custom-tabbar">
            <View className={`tab-item ${active === "feed" ? "tab-item-active" : ""}`} onClick={goToFeed}>
                <View className="tab-icon tab-icon-home">
                    <View className="home-roof" />
                    <View className="home-body" />
                </View>
                <Text>首页</Text>
            </View>
            <View className={`publish-tab ${active === "publish" ? "publish-tab-active" : ""}`} onClick={goToPublish}>
                <View className="publish-button">
                    <View className="publish-plus">
                    <View className="plus-line plus-line-horizontal" />
                    <View className="plus-line plus-line-vertical" />
                    </View>
                </View>
                <Text className="publish-label">发布</Text>
            </View>
            <View className={`tab-item ${active === "mine" ? "tab-item-active" : ""}`} onClick={goToMine}>
                <View className="tab-icon tab-icon-user">
                    <View className="user-head" />
                    <View className="user-body" />
                </View>
                <Text>我的</Text>
            </View>
        </View>
    )
}
