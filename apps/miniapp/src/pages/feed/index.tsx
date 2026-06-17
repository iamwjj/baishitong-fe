import { useEffect, useState } from "react";
import type { RidePost } from "@baishitong/shared/domain";
import { Image, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { unlockContact } from "../../services/contact";
import { listApprovedPosts } from "../../services/posts";
import { reportPost } from "../../services/reports";
import "./index.scss";

function goToPublish() {
  Taro.navigateTo({ url: "/pages/publish/index" });
}

function goToMine() {
  Taro.navigateTo({ url: "/pages/mine/index" });
}

function formatPublishedAt(createdAt: string) {
  const minutes = Math.max(1, Math.floor((Date.now() - new Date(createdAt).getTime()) / 60000));
  if (minutes < 60) return `${minutes}分钟前发布`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}小时前发布`;
  return `${Math.floor(minutes / 1440)}天前发布`;
}

export default function FeedPage() {
  const [posts, setPosts] = useState<RidePost[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPosts() {
    setLoading(true);
    try {
      const result = await listApprovedPosts();
      setPosts(result.items);
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "加载失败", icon: "none" });
    } finally {
      setLoading(false);
    }
  }

  async function handleContact(post: RidePost) {
    try {
      const contact = await unlockContact(post.postId);
      Taro.showModal({
        title: "联系方式",
        content: `手机号：${contact.contactPhone}${contact.contactWechat ? `\n微信号：${contact.contactWechat}` : ""}\n\n出行前请先核实身份与行程。`,
        showCancel: false
      });
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "暂时无法联系", icon: "none" });
    }
  }

  async function handleReport(post: RidePost) {
    try {
      await reportPost({ postId: post.postId, reason: "other", detail: "用户从首页快捷举报" });
      Taro.showToast({ title: "已收到举报", icon: "success" });
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "举报失败", icon: "none" });
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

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
        {loading && <View className="feed-empty">正在加载顺风车信息...</View>}
        {!loading && posts.length === 0 && <View className="feed-empty">暂无顺风车信息，来发布第一条吧。</View>}
        {!loading && posts.map((post) => (
          <View className="ride-card" key={post.postId}>
            <View className="ride-card-top">
              <View className={`ride-type ride-type-${post.rideType === "driver_offer" ? "blue" : "green"}`}>
                {post.rideType === "driver_offer" ? "车找人" : "人找车"}
              </View>
              <View className="report-link" onClick={() => handleReport(post)}>举报</View>
            </View>

            <View className="ride-route">{post.origin} → {post.destination}</View>

            <View className="ride-meta">
              <Text className="ride-time">{post.departureTime}</Text>
              <Text className="ride-separator">|</Text>
              <Text>{post.rideType === "driver_offer" ? "车主发布，可联系确认座位" : "乘客发布，可联系确认同行"}</Text>
            </View>

            <View className="ride-note">{post.content}</View>

            <View className="ride-footer">
              <View className="author">
                <Image className="author-avatar" mode="aspectFill" src={post.authorAvatar || ""} />
                <View>
                  <View className="author-name">{post.authorNickname}</View>
                  <View className="author-time">{formatPublishedAt(post.createdAt)}</View>
                </View>
              </View>
              <View className="contact-button" onClick={() => handleContact(post)}>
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
