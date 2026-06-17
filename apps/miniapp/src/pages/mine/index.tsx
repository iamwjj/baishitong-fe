import { useEffect, useState } from "react";
import type { UserProfile } from "@baishitong/shared/domain";
import { Image, Text, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { bindWechatPhone, getCurrentUser } from "../../services/user";
import "./index.scss";

const menuItems = [
  { title: "我的发布", desc: "查看和管理已发布行程" },
  { title: "联系记录", desc: "已联系过的同乡行程" },
  { title: "积分明细", desc: "积分获取与消耗记录" },
  { title: "安全指南", desc: "出行前核实与沟通建议" },
  { title: "意见反馈", desc: "告诉我们哪里需要改进" }
];

function goHome() {
  Taro.navigateTo({ url: "/pages/feed/index" });
}

function goPublish() {
  Taro.navigateTo({ url: "/pages/publish/index" });
}

export default function MinePage() {
  const [user, setUser] = useState<UserProfile>({
    userId: "local",
    nickname: "同乡用户",
    phoneBound: false,
    pointsBalance: 0,
    status: "normal"
  });

  async function loadUser() {
    try {
      const result = await getCurrentUser();
      setUser(result.user);
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "用户信息加载失败", icon: "none" });
    }
  }

  async function handleBindPhone() {
    try {
      const result = await bindWechatPhone("mock-phone-code-3800");
      setUser(result.user);
      Taro.showToast({ title: "手机号已绑定", icon: "success" });
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "绑定失败", icon: "none" });
    }
  }

  useEffect(() => {
    loadUser();
  }, []);

  return (
    <View className="mine-page">
      <View className="mine-header">
        <View className="profile-card">
          <View className="profile-main">
            <Image
              className="profile-avatar"
              mode="aspectFill"
              src={user.avatar || "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=160&q=80"}
            />
            <View className="profile-copy">
              <View className="profile-name">{user.nickname}</View>
              <View className="profile-status">
                {user.phoneBound ? `已绑定 ${user.phone || ""}` : "微信手机号待绑定"}
              </View>
            </View>
            <View className="profile-tag">{user.status === "normal" ? "正常" : "受限"}</View>
          </View>

          <View className="profile-stats">
            <View className="stat-item">
              <View className="stat-value">3</View>
              <View className="stat-label">可联系次数</View>
            </View>
            <View className="stat-divider" />
            <View className="stat-item">
              <View className="stat-value">{user.pointsBalance}</View>
              <View className="stat-label">我的积分</View>
            </View>
            <View className="stat-divider" />
            <View className="stat-item">
              <View className="stat-value">2</View>
              <View className="stat-label">我的发布</View>
            </View>
          </View>
        </View>
      </View>

      <View className="action-grid">
        <View className="action-card action-primary">
          <View className="action-title">获取联系次数</View>
          <View className="action-desc">MVP 阶段由运营手动发放</View>
        </View>
        <View className="action-card" onClick={handleBindPhone}>
          <View className="action-title">绑定手机号</View>
          <View className="action-desc">{user.phoneBound ? "已完成绑定" : "用于提升联系可信度"}</View>
        </View>
      </View>

      <View className="menu-card">
        {menuItems.map((item) => (
          <View className="menu-row" key={item.title}>
            <View className="menu-dot" />
            <View className="menu-copy">
              <View className="menu-title">{item.title}</View>
              <View className="menu-desc">{item.desc}</View>
            </View>
            <Text className="menu-arrow">›</Text>
          </View>
        ))}
      </View>

      <View className="service-note">
        <View className="note-title">同乡顺风车 · 安心提醒</View>
        <View className="note-desc">联系前先说明身份、路线和费用，线下出行请自行确认安全。</View>
      </View>

      <View className="custom-tabbar">
        <View className="tabbar-cradle" />
        <View className="tab-item" onClick={goHome}>
          <View className="tab-icon tab-icon-home">
            <View className="home-roof" />
            <View className="home-body" />
          </View>
          <Text>首页</Text>
        </View>
        <View className="publish-tab" onClick={goPublish}>
          <View className="publish-button">
            <View className="publish-plus">
              <View className="plus-line plus-line-horizontal" />
              <View className="plus-line plus-line-vertical" />
            </View>
          </View>
          <Text className="publish-label">发布</Text>
        </View>
        <View className="tab-item tab-item-active">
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
