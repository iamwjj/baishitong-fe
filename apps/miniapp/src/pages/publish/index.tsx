import { useState } from "react";
import { Input, Text, Textarea, View } from "@tarojs/components";
import Taro from "@tarojs/taro";
import { createRidePost } from "../../services/posts";
import "./index.scss";

const quickTimes = ["今天", "明天", "后天"];

function goHome() {
  Taro.navigateTo({ url: "/pages/feed/index" });
}

function goMine() {
  Taro.navigateTo({ url: "/pages/mine/index" });
}

function validatePublishInput(input: {
  origin: string;
  destination: string;
  departureTime: string;
  content: string;
  contactPhone: string;
}) {
  if (!input.origin.trim()) return "请填写出发地";
  if (!input.destination.trim()) return "请填写目的地";
  if (!input.departureTime.trim()) return "请填写出发时间";
  if (!input.content.trim()) return "请填写补充说明";
  if (!input.contactPhone.trim()) return "请填写手机号";
  return "";
}

export default function PublishPage() {
  const [rideType, setRideType] = useState<"driver_offer" | "passenger_request">("driver_offer");
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [departureTime, setDepartureTime] = useState("");
  const [seatInfo, setSeatInfo] = useState("");
  const [luggageInfo, setLuggageInfo] = useState("");
  const [remark, setRemark] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactWechat, setContactWechat] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const content = [seatInfo, luggageInfo, remark].filter(Boolean).join("，");

  async function handleSubmit() {
    if (submitting) return;

    const input = {
      rideType,
      origin,
      destination,
      departureTime,
      content,
      contactPhone,
      contactWechat
    };
    const validationMessage = validatePublishInput(input);

    if (validationMessage) {
      Taro.showToast({ title: validationMessage, icon: "none" });
      return;
    }

    setSubmitting(true);
    try {
      await createRidePost(input);
      Taro.showModal({
        title: "发布成功",
        content: "行程已提交审核，通过后会展示在首页。",
        showCancel: false,
        success: () => Taro.navigateTo({ url: "/pages/feed/index" })
      });
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "发布失败", icon: "none" });
    } finally {
      setSubmitting(false);
    }
  }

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
          <View
            className={`type-option ${rideType === "driver_offer" ? "type-option-active" : ""}`}
            onClick={() => setRideType("driver_offer")}
          >
            车找人
          </View>
          <View
            className={`type-option ${rideType === "passenger_request" ? "type-option-active" : ""}`}
            onClick={() => setRideType("passenger_request")}
          >
            人找车
          </View>
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">路线信息</View>
        <View className="field-row">
          <Text className="field-label">出发地</Text>
          <Input
            className="field-input"
            placeholder="例如：桐乡市区"
            placeholderClass="field-placeholder"
            value={origin}
            onInput={(event) => setOrigin(event.detail.value)}
          />
        </View>
        <View className="field-row">
          <Text className="field-label">目的地</Text>
          <Input
            className="field-input"
            placeholder="例如：杭州东站"
            placeholderClass="field-placeholder"
            value={destination}
            onInput={(event) => setDestination(event.detail.value)}
          />
        </View>
        <View className="field-row field-row-last">
          <Text className="field-label">出发时间</Text>
          <Input
            className="field-input"
            placeholder="例如：明天 18:30"
            placeholderClass="field-placeholder"
            value={departureTime}
            onInput={(event) => setDepartureTime(event.detail.value)}
          />
        </View>
        <View className="quick-time-list">
          {quickTimes.map((item) => (
            <View className="quick-time" key={item} onClick={() => setDepartureTime(item)}>
              {item}
            </View>
          ))}
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">补充说明</View>
        <View className="field-row">
          <Text className="field-label">人数/座位</Text>
          <Input
            className="field-input"
            placeholder="例如：还有2个座"
            placeholderClass="field-placeholder"
            value={seatInfo}
            onInput={(event) => setSeatInfo(event.detail.value)}
          />
        </View>
        <View className="field-row">
          <Text className="field-label">行李</Text>
          <Input
            className="field-input"
            placeholder="可带小件行李 / 不带大件行李"
            placeholderClass="field-placeholder"
            value={luggageInfo}
            onInput={(event) => setLuggageInfo(event.detail.value)}
          />
        </View>
        <View className="textarea-wrap">
          <Textarea
            className="remark-input"
            maxlength={80}
            placeholder="补充路线、上车点、是否走高速等"
            placeholderClass="field-placeholder"
            value={remark}
            onInput={(event) => setRemark(event.detail.value)}
          />
          <View className="textarea-count">{remark.length}/80</View>
        </View>
      </View>

      <View className="form-card">
        <View className="section-title">联系方式</View>
        <View className="field-row">
          <Text className="field-label">手机号</Text>
          <Input
            className="field-input"
            placeholder="用于联系，不会在首页直接展示"
            placeholderClass="field-placeholder"
            type="number"
            value={contactPhone}
            onInput={(event) => setContactPhone(event.detail.value)}
          />
        </View>
        <View className="field-row field-row-last">
          <Text className="field-label">微信号</Text>
          <Input
            className="field-input"
            placeholder="选填"
            placeholderClass="field-placeholder"
            value={contactWechat}
            onInput={(event) => setContactWechat(event.detail.value)}
          />
        </View>
      </View>

      <View className="publish-actions">
        <View className={`submit-button ${submitting ? "submit-button-disabled" : ""}`} onClick={handleSubmit}>
          {submitting ? "提交中..." : "发布行程"}
        </View>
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
