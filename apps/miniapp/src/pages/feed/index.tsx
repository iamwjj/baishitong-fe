import { Image, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import "./index.scss";

interface RideItem {
  id: string;
  type: "车找人" | "人找车";
  typeTone: "blue" | "green";
  route: string;
  time: string;
  info: string;
  note: string;
  author: string;
  publishedAt: string;
  avatar: string;
}

const rides: RideItem[] = [
  {
    id: "ride-1",
    type: "车找人",
    typeTone: "blue",
    route: "桐乡市区 → 杭州东站",
    time: "明天 18:30",
    info: "还有2个座，可带小件行李",
    note: "走高速，大约1.5小时",
    author: "小陈",
    publishedAt: "1小时前发布",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=120&q=80"
  },
  {
    id: "ride-2",
    type: "人找车",
    typeTone: "green",
    route: "杭州东站 → 老家县城",
    time: "今晚 20:00",
    info: "1人，时间可商量",
    note: "想找顺路车，少量行李",
    author: "阿敏",
    publishedAt: "12分钟前发布",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80"
  },
  {
    id: "ride-3",
    type: "车找人",
    typeTone: "blue",
    route: "县城客运站 → 上海虹桥",
    time: "周六 09:00",
    info: "还剩1座",
    note: "可在高速口上车",
    author: "老周",
    publishedAt: "30分钟前发布",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=120&q=80"
  }
];

function goToPublish() {
  Taro.navigateTo({ url: "/pages/publish/index" });
}

function goToMine() {
  Taro.navigateTo({ url: "/pages/mine/index" });
}

export default function FeedPage() {
  return (
    <View className="feed-page">
      <View className="feed-header">
        <View className="feed-hero">
          <View>
            <View className="feed-title">同乡顺风车</View>
            <View className="feed-subtitle">
              <Text className="location-mark">●</Text>
              <Text>同乡同行 · 安心出发</Text>
            </View>
          </View>
          <View className="quota-pill">
            <Text className="quota-icon">礼</Text>
            <Text>今日免费联系 1 次</Text>
            <Text className="chevron">›</Text>
          </View>
        </View>

        <View className="rules-link">规则说明 ›</View>

        <View className="safety-panel">
          <View className="shield-mark">✓</View>
          <View className="safety-copy">
            <View className="safety-title">先核实身份与行程，出行更安心</View>
            <View className="safety-desc">建议出发前互相确认身份与行程细节</View>
          </View>
          <View className="guide-link">安全指南 ›</View>
        </View>
      </View>

      <View className="ride-list">
        {rides.map((ride) => (
          <View className="ride-card" key={ride.id}>
            <View className="ride-card-top">
              <View className={`ride-type ride-type-${ride.typeTone}`}>{ride.type}</View>
              <View className="report-link">举报</View>
            </View>

            <View className="ride-route">{ride.route}</View>

            <View className="ride-meta">
              <Text className="ride-time">{ride.time}</Text>
              <Text className="ride-separator">|</Text>
              <Text>{ride.info}</Text>
            </View>

            <View className="ride-note">{ride.note}</View>

            <View className="ride-footer">
              <View className="author">
                <Image className="author-avatar" mode="aspectFill" src={ride.avatar} />
                <View>
                  <View className="author-name">{ride.author}</View>
                  <View className="author-time">{ride.publishedAt}</View>
                </View>
              </View>
              <View className="contact-button">
                <Text className="contact-lock">锁</Text>
                <Text>联系TA</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View className="custom-tabbar">
        <View className="tabbar-cradle" />
        <View className="tab-item tab-item-active">
          <View className="tab-icon tab-icon-home">
            <View className="home-roof" />
            <View className="home-body" />
          </View>
          <Text>首页</Text>
        </View>
        <View className="publish-tab" onClick={goToPublish}>
          <View className="publish-button">
            <View className="publish-plus">
              <View className="plus-line plus-line-horizontal" />
              <View className="plus-line plus-line-vertical" />
            </View>
          </View>
          <Text className="publish-label">发布</Text>
        </View>
        <View className="tab-item" onClick={goToMine}>
          <View className="tab-icon tab-icon-user">
            <View className="user-head" />
            <View className="user-body" />
          </View>
          <Text>我的</Text>
        </View>
      </View>
    </View>
  );
}
