import { Input, Text, Textarea, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import "./index.scss";

const quickTimes = ["今天", "明天", "后天"];

function goHome() {
  Taro.navigateTo({ url: "/pages/feed/index" });
}

function goMine() {
  Taro.navigateTo({ url: "/pages/mine/index" });
}

export default function PublishPage() {
  return (
    <View className="publish-page">
      <View className="publish-header">
        <View>
          <View className="publish-title">发布行程</View>
          <View className="publish-subtitle">把路线说清楚，更快遇到顺路同乡</View>
        </View>
        <View className="publish-badge">草稿自动保留</View>
      </View>

      <View className="publish-tip">
        <View className="tip-icon">!</View>
        <View className="tip-copy">
          <View className="tip-title">发布前请确认时间和上下车地点</View>
          <View className="tip-desc">平台仅做信息展示，联系后请自行核实身份与行程。</View>
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">行程类型</View>
        <View className="type-switch">
          <View className="type-option type-option-active">车找人</View>
          <View className="type-option">人找车</View>
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">路线信息</View>
        <View className="field-row">
          <Text className="field-label">出发地</Text>
          <Input className="field-input" placeholder="例如：桐乡市区" placeholderClass="field-placeholder" />
        </View>
        <View className="field-row">
          <Text className="field-label">目的地</Text>
          <Input className="field-input" placeholder="例如：杭州东站" placeholderClass="field-placeholder" />
        </View>
        <View className="field-row field-row-last">
          <Text className="field-label">出发时间</Text>
          <Input className="field-input" placeholder="例如：明天 18:30" placeholderClass="field-placeholder" />
        </View>
        <View className="quick-time-list">
          {quickTimes.map((item) => (
            <View className="quick-time" key={item}>
              {item}
            </View>
          ))}
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">补充说明</View>
        <View className="field-row">
          <Text className="field-label">人数/座位</Text>
          <Input className="field-input" placeholder="例如：还有2个座" placeholderClass="field-placeholder" />
        </View>
        <View className="field-row">
          <Text className="field-label">行李</Text>
          <Input className="field-input" placeholder="可带小件行李 / 不带大件行李" placeholderClass="field-placeholder" />
        </View>
        <View className="textarea-wrap">
          <Textarea
            className="remark-input"
            maxlength={80}
            placeholder="补充路线、上车点、是否走高速等"
            placeholderClass="field-placeholder"
          />
          <View className="textarea-count">0/80</View>
        </View>
      </View>

      <View className="publish-actions">
        <View className="submit-button">发布行程</View>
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
        <View className="publish-tab publish-tab-active">
          <View className="publish-button">
            <View className="publish-plus">
              <View className="plus-line plus-line-horizontal" />
              <View className="plus-line plus-line-vertical" />
            </View>
          </View>
          <Text className="publish-label">发布</Text>
        </View>
        <View className="tab-item" onClick={goMine}>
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
