# 同乡顺风车 MVP 实施计划

> **给后续执行者的要求：** 执行本计划时，必须使用 `superpowers:subagent-driven-development`（推荐）或 `superpowers:executing-plans` 按任务逐项推进。所有任务使用 checkbox（`- [ ]`）跟踪。

**目标：** 做出第一版可运行的同乡顺风车 MVP，让用户可以浏览已审核帖子、发布待审核帖子、解锁联系方式，运营人员可以审核和管理内容。

**架构：** 前端使用 Taro + React + TypeScript，一套代码优先支持微信小程序，并为 H5 版本预留适配。后端使用独立 HTTP API 承接业务规则，使用 MySQL 存储业务数据，避免前端直接依赖微信云函数，保证小程序和 H5 共用同一套接口。运营后台使用 Vue3 + Vite + TypeScript + Ant Design Vue，调用同一套后台 API。

**技术栈：** Taro、React、TypeScript、Node.js HTTP API、MySQL、Vue3 + Vite + Ant Design Vue 管理后台、Vitest 单元测试。

---

## 1. 范围说明

本计划只覆盖第一阶段“顺风车 MVP 纵向闭环”，包含：

- Taro 用户端：信息流、发布、我的、联系解锁、举报入口。
- 后端 API：用户、帖子、审核、联系记录、积分/免费次数、举报。
- 运营后台：审核台、内容管理、用户与积分管理、举报处理。
- 文档与验收：接口契约、手工验收清单。

暂不包含：

- 公众号自动发帖。
- 在线支付、担保交易、站内聊天。
- 路线智能匹配。
- 多分类信息流。
- 复杂角色权限和数据大屏。

---

## 2. 推荐目录结构

当前仓库是前端仓库，但为了第一版联调清晰，建议先按 monorepo 方式组织。如果后端未来独立成仓库，也可以平移 `server` 目录。

```text
E:\Project\baishitong-fe\
  package.json
  tsconfig.base.json
  docs\
    api\
      ride-mvp-contract.md
    qa\
      ride-mvp-manual-test.md
  packages\
    shared\
      package.json
      tsconfig.json
      src\
        domain.ts
        quota.ts
        validation.ts
      tests\
        quota.test.ts
        validation.test.ts
  apps\
    miniapp\
      package.json
      project.config.json
      config\
        index.ts
        dev.ts
        prod.ts
      src\
        app.config.ts
        app.tsx
        app.scss
        services\
          http.ts
          posts.ts
          contact.ts
          reports.ts
          user.ts
        pages\
          feed\
            index.config.ts
            index.tsx
            index.scss
          publish\
            index.config.ts
            index.tsx
            index.scss
          mine\
            index.config.ts
            index.tsx
            index.scss
    admin\
      package.json
      index.html
      vite.config.ts
      src\
        main.ts
        api.ts
        App.vue
        pages\
          ReviewQueue.vue
          PostManagement.vue
          UserManagement.vue
          ReportManagement.vue
  server\
    package.json
    tsconfig.json
    src\
      app.ts
      routes\
        posts.ts
        contact.ts
        reports.ts
        admin.ts
      services\
        quota.ts
        posts.ts
        points.ts
      storage\
        schema.sql
```

职责划分：

- `packages/shared`：前端、后台、服务端共用的类型、校验和积分/免费次数规则。它不是页面或业务模块，而是一个内部共享包，目的是让 Taro 用户端、Vue 后台和 Node 服务端使用同一套字段名、枚举值和纯业务规则，减少三端各写一份导致的不一致。
- `apps/miniapp`：Taro 用户端，同时面向微信小程序和未来 H5。
- `apps/admin`：Vue3 + Ant Design Vue 运营后台 Web 端。
- `server`：独立 HTTP API，承接业务规则和数据库读写。
- `docs/api`：前后端接口契约。
- `docs/qa`：手工验收清单。

---

## 3. 关键技术决策

### 3.1 为什么用 Taro

用户端使用 Taro 的原因：

- 你不熟悉原生微信小程序开发，Taro + React 的开发体验更接近常规前端。
- 后续希望支持 H5，一套页面和业务组件可以复用。
- 页面层可以复用 React 组件、hooks、TypeScript 类型和常规工程化工具。

### 3.2 为什么不直接绑定微信云函数

如果第一版直接使用 `wx.cloud.callFunction`，H5 版本会遇到明显迁移成本。为了保持跨端能力，前端只调用 HTTP API：

- 微信小程序端：Taro request 调用后端 API。
- H5 端：浏览器 fetch/request 调用同一套 API。
- 后端负责用户、积分、审核、联系记录和举报等业务规则。

如果早期希望继续使用云开发，也建议暴露 HTTP 触发器，而不是让页面直接依赖微信专有调用方式。

### 3.3 登录与身份

第一版身份策略：

- 微信小程序端通过微信登录拿到临时 code，提交给后端换取平台 token。
- 手机号绑定使用微信手机号能力：用户点击绑定按钮后，Taro 调用微信小程序手机号授权能力拿到一次性 code，后端用该 code 换取手机号并写入用户资料。
- H5 端先预留手机号登录或验证码登录能力，MVP 可先不开放。
- 所有关键 API 都通过平台 token 鉴权。
- 发布、联系、举报前必须绑定手机号。

### 3.4 积分和广告

MVP 阶段不接入微信激励视频广告。积分获取先通过运营后台手动发放，用来验证“免费次数 + 积分消耗”的产品机制。正式上线或用户量增长后，再接入微信激励视频广告，把广告完成回调接到积分发放接口。

### 3.5 小程序视觉设计要求

小程序页面需要先做出可看的产品感，而不是只堆功能。第一版视觉方向：

- 主色调使用淡蓝色，建议主色 `#5BA7F7`，浅背景 `#F3F8FF`，重点按钮使用较饱和蓝色。
- 页面整体简洁大方，信息密度适中，不做复杂装饰和营销式大图。
- 首页信息流以“同乡朋友圈”感觉为主，帖子卡片清晰展示供需类型、路线、时间和说明。
- 发布页表单要轻量，字段分组清楚，输入框高度和间距舒适。
- “联系 TA”动作要明确，但不要让积分/消耗提示喧宾夺主。
- H5 和微信小程序视觉尽量一致，避免 H5 看起来像临时调试页。

### 3.6 执行顺序偏好

实施时先让页面和主流程跑起来，方便尽早查看产品形态。单元测试后置到页面、后端和后台基础功能之后再补齐；最终验收阶段仍必须运行测试和构建检查。

---

## 4. 任务拆分

### Task 1：初始化工作区和共享类型

**文件：**

- 新建：`package.json`
- 新建：`tsconfig.base.json`
- 新建：`packages/shared/package.json`
- 新建：`packages/shared/tsconfig.json`
- 新建：`packages/shared/src/domain.ts`

- [ ] **Step 1：创建根工作区**

创建 `package.json`：

```json
{
  "name": "baishitong-fe",
  "private": true,
  "version": "0.1.0",
  "workspaces": [
    "packages/shared",
    "apps/miniapp",
    "apps/admin",
    "server"
  ],
  "scripts": {
    "test": "vitest run",
    "miniapp:dev:weapp": "npm --workspace apps/miniapp run dev:weapp",
    "miniapp:dev:h5": "npm --workspace apps/miniapp run dev:h5",
    "miniapp:build:weapp": "npm --workspace apps/miniapp run build:weapp",
    "miniapp:build:h5": "npm --workspace apps/miniapp run build:h5",
    "admin:dev": "npm --workspace apps/admin run dev",
    "admin:build": "npm --workspace apps/admin run build",
    "server:dev": "npm --workspace server run dev"
  },
  "devDependencies": {
    "typescript": "^5",
    "vitest": "^3"
  }
}
```

创建 `tsconfig.base.json`：

```json
{
  "compilerOptions": {
    "target": "ES2021",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true
  }
}
```

- [ ] **Step 2：创建共享包**

创建 `packages/shared/package.json`：

```json
{
  "name": "@baishitong/shared",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "exports": {
    "./domain": "./src/domain.ts",
    "./quota": "./src/quota.ts",
    "./validation": "./src/validation.ts"
  }
}
```

创建 `packages/shared/tsconfig.json`：

```json
{
  "extends": "../../tsconfig.base.json",
  "include": ["src", "tests"]
}
```

创建 `packages/shared/src/domain.ts`：

```ts
export type RideType = "driver_offer" | "passenger_request";
export type PostStatus = "pending" | "approved" | "rejected" | "removed";
export type UserStatus = "normal" | "banned";
export type ContactCostType = "free_quota" | "points" | "ad_unlock";
export type ReportReason = "fake" | "harassment" | "fraud" | "ad" | "other";

export interface RidePost {
  postId: string;
  postType: "ride";
  tags: string[];
  rideType: RideType;
  origin: string;
  destination: string;
  departureTime: string;
  content: string;
  images: string[];
  contactPhone?: string;
  contactWechat?: string;
  authorUserId: string;
  authorNickname: string;
  authorAvatar?: string;
  status: PostStatus;
  rejectReason?: string;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  removedAt?: string;
}

export interface UserProfile {
  userId: string;
  nickname: string;
  avatar?: string;
  phoneBound: boolean;
  phone?: string;
  pointsBalance: number;
  status: UserStatus;
}

export interface ContactUnlockResult {
  contactPhone: string;
  contactWechat?: string;
  costType: ContactCostType;
  pointsCost: number;
}
```

- [ ] **Step 3：安装依赖并提交**

运行：

```powershell
npm install
git add package.json package-lock.json tsconfig.base.json packages/shared
git commit -m "chore: 初始化工作区和共享类型"
```

验收：

- npm 安装成功。
- `packages/shared` 中的类型可以被后续前端、后台、服务端引用。

---

### Task 2：实现共享校验与积分/免费次数规则

**文件：**

- 新建：`packages/shared/src/quota.ts`
- 新建：`packages/shared/src/validation.ts`

- [ ] **Step 1：实现免费次数和积分规则**

创建 `packages/shared/src/quota.ts`：

```ts
import type { ContactCostType } from "./domain";

export interface CostDecision {
  allowed: boolean;
  costType: ContactCostType;
  pointsCost: number;
}

export function decidePublishCost(input: {
  usedFreePublishesToday: number;
  pointsBalance: number;
}): CostDecision {
  if (input.usedFreePublishesToday < 1) {
    return { allowed: true, costType: "free_quota", pointsCost: 0 };
  }

  return {
    allowed: input.pointsBalance >= 2,
    costType: "points",
    pointsCost: 2
  };
}

export function decideContactCost(input: {
  usedFreeContactsToday: number;
  pointsBalance: number;
}): CostDecision {
  if (input.usedFreeContactsToday < 1) {
    return { allowed: true, costType: "free_quota", pointsCost: 0 };
  }

  return {
    allowed: input.pointsBalance >= 5,
    costType: "points",
    pointsCost: 5
  };
}
```

- [ ] **Step 2：实现发布与举报校验**

创建 `packages/shared/src/validation.ts`：

```ts
import type { ReportReason, RideType } from "./domain";

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

export interface RidePostInput {
  rideType: string;
  origin: string;
  destination: string;
  departureTime: string;
  content: string;
  contactPhone: string;
  contactWechat?: string;
}

export interface ReportInput {
  reason: string;
  detail: string;
}

const rideTypes: RideType[] = ["driver_offer", "passenger_request"];
const reportReasons: ReportReason[] = ["fake", "harassment", "fraud", "ad", "other"];

export function validateRidePostInput(input: RidePostInput): ValidationResult {
  const errors: string[] = [];

  if (!rideTypes.includes(input.rideType as RideType)) errors.push("请选择车找人或人找车");
  if (!input.origin.trim()) errors.push("请填写出发地");
  if (!input.destination.trim()) errors.push("请填写目的地");
  if (!input.departureTime.trim()) errors.push("请填写出发时间");
  if (!input.content.trim()) errors.push("请填写补充说明");
  if (!input.contactPhone.trim()) errors.push("请填写手机号");

  return { ok: errors.length === 0, errors };
}

export function validateReportInput(input: ReportInput): ValidationResult {
  if (!reportReasons.includes(input.reason as ReportReason)) {
    return { ok: false, errors: ["请选择举报原因"] };
  }

  return { ok: true, errors: [] };
}
```

- [ ] **Step 3：提交共享规则**

运行：

```powershell
git add packages/shared
git commit -m "feat: 增加顺风车校验和积分规则"
```

验收：

- 发布、联系的免费次数规则与产品文档一致。
- 发布和举报的校验规则可被 Taro 用户端和后端复用。
- 单元测试在后置测试任务中补齐。

---

### Task 3：定义跨端 API 契约

**文件：**

- 新建：`docs/api/ride-mvp-contract.md`

- [ ] **Step 1：编写接口契约**

创建 `docs/api/ride-mvp-contract.md`：

```markdown
# 顺风车 MVP 接口契约

## 通用约定

- 所有接口使用 JSON。
- 用户端接口需要登录 token。
- 后台接口需要运营人员 token。
- 时间字段第一版允许使用用户输入的自然文本，后期再统一为标准时间选择器。

## 用户端接口

### POST /api/auth/wechat-login

用途：微信小程序登录。

请求：

```json
{
  "code": "wx-login-code",
  "nickname": "用户昵称",
  "avatar": "https://example.com/avatar.png"
}
```

### POST /api/users/bind-wechat-phone

用途：使用微信手机号能力绑定手机号。小程序端通过手机号授权按钮拿到 `code`，后端使用微信接口换取手机号。

请求：

```json
{
  "code": "wechat-phone-code"
}
```

响应：

```json
{
  "user": {
    "userId": "u_001",
    "phoneBound": true,
    "phone": "13800138000",
    "pointsBalance": 0,
    "status": "normal"
  }
}
```

响应：

```json
{
  "token": "platform-token",
  "user": {
    "userId": "u_001",
    "phoneBound": false,
    "pointsBalance": 0,
    "status": "normal"
  }
}
```

### GET /api/posts

用途：获取已审核顺风车信息流。

响应：

```json
{
  "items": [],
  "nextCursor": ""
}
```

### POST /api/posts

用途：发布顺风车，提交后进入待审核。

请求：

```json
{
  "rideType": "driver_offer",
  "origin": "老家县城",
  "destination": "杭州东站",
  "departureTime": "明天 18:30",
  "content": "还有 2 个座，可带少量行李。",
  "contactPhone": "13800138000",
  "contactWechat": "wx-user"
}
```

响应：

```json
{
  "postId": "p_001",
  "status": "pending"
}
```

### POST /api/posts/:postId/contact

用途：解锁联系方式。

响应：

```json
{
  "contactPhone": "13800138000",
  "contactWechat": "wx-user",
  "costType": "free_quota",
  "pointsCost": 0
}
```

说明：MVP 阶段如果用户免费联系次数已用完且积分不足，接口返回错误提示“免费联系次数已用完，请联系运营获取积分”。正式接入微信激励视频广告后，再增加广告回调发放积分。

### POST /api/reports

用途：举报帖子。

请求：

```json
{
  "postId": "p_001",
  "reason": "fraud",
  "detail": "对方要求提前转账"
}
```

## 后台接口

### GET /api/admin/posts/pending

用途：获取待审核帖子。

### POST /api/admin/posts/:postId/review

用途：通过或拒绝帖子。

请求：

```json
{
  "decision": "approved",
  "rejectReason": ""
}
```

### POST /api/admin/users/:userId/points

用途：人工调整积分。

请求：

```json
{
  "amount": 10,
  "reason": "人工补偿"
}
```

说明：MVP 阶段积分主要通过该后台接口手动发放，用来验证积分机制；微信激励视频广告在上线阶段接入。
```

- [ ] **Step 2：提交**

运行：

```powershell
git add docs/api/ride-mvp-contract.md
git commit -m "docs: 增加顺风车 MVP 接口契约"
```

验收：

- Taro 用户端、H5 端、后台都可以按这份契约对接。

---

### Task 4：搭建 Taro 用户端

**文件：**

- 新建：`apps/miniapp/package.json`
- 新建：`apps/miniapp/project.config.json`
- 新建：`apps/miniapp/config/index.ts`
- 新建：`apps/miniapp/config/dev.ts`
- 新建：`apps/miniapp/config/prod.ts`
- 新建：`apps/miniapp/src/app.config.ts`
- 新建：`apps/miniapp/src/app.tsx`
- 新建：`apps/miniapp/src/app.scss`
- 新建：`apps/miniapp/src/services/http.ts`

- [ ] **Step 1：初始化 Taro 项目**

推荐使用 Taro CLI 初始化，再把生成结果放到 `apps/miniapp`。初始化选择：

- 框架：React。
- 语言：TypeScript。
- CSS：Sass。
- 包管理器：npm。

运行方式示例：

```powershell
npx @tarojs/cli init miniapp-temp
```

然后将生成的核心文件迁移到：

```text
apps/miniapp
```

- [ ] **Step 2：配置小程序和 H5 脚本**

`apps/miniapp/package.json` 需要包含：

```json
{
  "name": "baishitong-miniapp",
  "private": true,
  "version": "0.1.0",
  "scripts": {
    "dev:weapp": "taro build --type weapp --watch",
    "dev:h5": "taro build --type h5 --watch",
    "build:weapp": "taro build --type weapp",
    "build:h5": "taro build --type h5"
  }
}
```

- [ ] **Step 3：配置页面和 tabBar**

创建或修改 `apps/miniapp/src/app.config.ts`：

```ts
export default defineAppConfig({
  pages: [
    "pages/feed/index",
    "pages/publish/index",
    "pages/mine/index"
  ],
  window: {
    navigationBarTitleText: "同乡顺风车",
    navigationBarBackgroundColor: "#ffffff",
    navigationBarTextStyle: "black",
    backgroundColor: "#f6f7f9"
  },
  tabBar: {
    color: "#6b7280",
    selectedColor: "#1677ff",
    backgroundColor: "#ffffff",
    list: [
      { pagePath: "pages/feed/index", text: "首页" },
      { pagePath: "pages/publish/index", text: "发布" },
      { pagePath: "pages/mine/index", text: "我的" }
    ]
  }
});
```

- [ ] **Step 4：封装跨端 HTTP 请求**

创建 `apps/miniapp/src/services/http.ts`：

```ts
import Taro from "@tarojs/taro";

const API_BASE_URL = process.env.TARO_APP_API_BASE_URL || "http://localhost:3000";

export async function request<T>(options: {
  url: string;
  method?: "GET" | "POST" | "PUT" | "DELETE";
  data?: unknown;
}): Promise<T> {
  const token = Taro.getStorageSync("token");

  const response = await Taro.request<T>({
    url: `${API_BASE_URL}${options.url}`,
    method: options.method || "GET",
    data: options.data,
    header: {
      Authorization: token ? `Bearer ${token}` : ""
    }
  });

  if (response.statusCode < 200 || response.statusCode >= 300) {
    throw new Error(typeof response.data === "string" ? response.data : "请求失败");
  }

  return response.data;
}
```

- [ ] **Step 5：构建验证并提交**

运行：

```powershell
npm install
npm run miniapp:build:weapp
npm run miniapp:build:h5
git add apps/miniapp package.json package-lock.json
git commit -m "feat: 搭建 Taro 用户端"
```

验收：

- 微信小程序构建成功。
- H5 构建成功。
- 用户端请求层不依赖 `wx.cloud.callFunction`。

---

### Task 5：实现 Taro 信息流页面

**文件：**

- 新建：`apps/miniapp/src/services/posts.ts`
- 新建：`apps/miniapp/src/pages/feed/index.config.ts`
- 新建：`apps/miniapp/src/pages/feed/index.tsx`
- 新建：`apps/miniapp/src/pages/feed/index.scss`

**设计要求：**

- 主色使用淡蓝色，信息流背景为浅蓝灰，卡片为白色。
- 卡片边角控制在 8px 左右，页面保持简洁，不叠卡片，不使用花哨装饰。
- 路线是卡片第一视觉重点，供需类型使用蓝色标签。
- 联系按钮使用清晰的淡蓝主按钮，举报入口保持弱化。
- 文案密度适中，移动端不能拥挤。

- [ ] **Step 1：封装帖子接口**

创建 `apps/miniapp/src/services/posts.ts`：

```ts
import type { RidePost } from "@baishitong/shared/domain";
import { request } from "./http";

export function listApprovedPosts() {
  return request<{ items: RidePost[]; nextCursor: string }>({
    url: "/api/posts"
  });
}

export function createRidePost(input: {
  rideType: string;
  origin: string;
  destination: string;
  departureTime: string;
  content: string;
  contactPhone: string;
  contactWechat?: string;
}) {
  return request<{ postId: string; status: string }>({
    url: "/api/posts",
    method: "POST",
    data: input
  });
}
```

- [ ] **Step 2：实现首页信息流**

创建 `apps/miniapp/src/pages/feed/index.config.ts`：

```ts
export default definePageConfig({
  navigationBarTitleText: "同乡顺风车",
  enablePullDownRefresh: true
});
```

创建 `apps/miniapp/src/pages/feed/index.tsx`：

```tsx
import { useEffect, useState } from "react";
import Taro, { usePullDownRefresh } from "@tarojs/taro";
import { Button, Image, Text, View } from "@tarojs/components";
import type { RidePost } from "@baishitong/shared/domain";
import { listApprovedPosts } from "../../services/posts";
import { unlockContact } from "../../services/contact";
import "./index.scss";

export default function FeedPage() {
  const [loading, setLoading] = useState(true);
  const [posts, setPosts] = useState<RidePost[]>([]);

  async function loadPosts() {
    setLoading(true);
    try {
      const result = await listApprovedPosts();
      setPosts(result.items);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPosts();
  }, []);

  usePullDownRefresh(async () => {
    await loadPosts();
    Taro.stopPullDownRefresh();
  });

  async function handleContact(postId: string) {
    try {
      const contact = await unlockContact(postId);
      Taro.showModal({
        title: "联系方式",
        content: `手机号：${contact.contactPhone}${contact.contactWechat ? `\n微信号：${contact.contactWechat}` : ""}`,
        showCancel: false
      });
    } catch (error) {
      Taro.showToast({ title: error instanceof Error ? error.message : "暂时无法联系", icon: "none" });
    }
  }

  if (loading) return <View className="empty">加载中...</View>;
  if (posts.length === 0) return <View className="empty">暂无顺风车信息，来发布第一条吧。</View>;

  return (
    <View className="page">
      {posts.map((post) => (
        <View className="card post" key={post.postId}>
          <View className="postHead">
            {post.authorAvatar ? <Image className="avatar" src={post.authorAvatar} /> : <View className="avatar" />}
            <View>
              <View className="nickname">{post.authorNickname}</View>
              <Text className="time">{post.createdAt}</Text>
            </View>
          </View>
          <View className="badge">{post.rideType === "driver_offer" ? "车找人" : "人找车"}</View>
          <View className="route">{post.origin} → {post.destination}</View>
          <View className="depart">出发时间：{post.departureTime}</View>
          <View className="content">{post.content}</View>
          <View className="actions">
            <Button size="mini" onClick={() => handleContact(post.postId)}>联系 TA</Button>
          </View>
        </View>
      ))}
    </View>
  );
}
```

- [ ] **Step 3：实现样式**

创建 `apps/miniapp/src/pages/feed/index.scss`：

```scss
.page {
  min-height: 100vh;
  padding: 24px;
  background: #f3f8ff;
  box-sizing: border-box;
}

.empty {
  padding: 80px 24px;
  color: #6b7280;
  text-align: center;
}

.card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 12px;
  box-shadow: 0 6px 18px rgba(91, 167, 247, 0.08);
}

.postHead {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e5e7eb;
}

.nickname {
  font-weight: 600;
}

.time {
  color: #6b7280;
  font-size: 12px;
}

.badge {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 6px;
  background: #e8f3ff;
  color: #2478d4;
  font-size: 12px;
}

.route {
  margin-top: 8px;
  font-size: 18px;
  font-weight: 700;
}

.depart,
.content {
  margin-top: 8px;
  color: #374151;
  line-height: 1.6;
}

.actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 12px;
}
```

- [ ] **Step 4：构建并提交**

运行：

```powershell
npm run miniapp:build:weapp
npm run miniapp:build:h5
git add apps/miniapp/src/pages/feed apps/miniapp/src/services/posts.ts
git commit -m "feat: 实现 Taro 信息流页面"
```

验收：

- 微信小程序端页面可构建。
- H5 端页面可构建。
- 首页不使用微信原生 WXML/WXSS 写法。
- 首页视觉符合淡蓝主色、简洁大方、内容清晰的要求。

---

### Task 6：实现发布页、我的页和联系服务

**文件：**

- 新建：`apps/miniapp/src/services/contact.ts`
- 新建：`apps/miniapp/src/services/user.ts`
- 新建：`apps/miniapp/src/pages/publish/index.config.ts`
- 新建：`apps/miniapp/src/pages/publish/index.tsx`
- 新建：`apps/miniapp/src/pages/publish/index.scss`
- 新建：`apps/miniapp/src/pages/mine/index.config.ts`
- 新建：`apps/miniapp/src/pages/mine/index.tsx`
- 新建：`apps/miniapp/src/pages/mine/index.scss`

**设计要求：**

- 发布页要像一个轻量信息发布表单，不要像后台录入表。字段分组清晰，输入区留白充足。
- 我的页以账户状态和安全提示为主，淡蓝色用于状态块、图标背景和主要按钮。
- 联系弹窗文案要克制，突出手机号/微信号，同时提示不要提前转账。
- 小程序和 H5 的版式保持一致，H5 宽屏时内容区限制最大宽度，避免表单横向拉满。

- [ ] **Step 1：封装联系接口**

创建 `apps/miniapp/src/services/contact.ts`：

```ts
import type { ContactUnlockResult } from "@baishitong/shared/domain";
import { request } from "./http";

export function unlockContact(postId: string) {
  return request<ContactUnlockResult>({
    url: `/api/posts/${postId}/contact`,
    method: "POST"
  });
}
```

- [ ] **Step 2：实现发布页**

发布页字段：

- 车找人 / 人找车。
- 出发地。
- 目的地。
- 出发时间。
- 补充说明。
- 手机号。
- 微信号，选填。

提交逻辑：

- 先调用 `validateRidePostInput` 做前端校验。
- 校验通过后调用 `createRidePost`。
- 成功后提示“审核通过后会展示在首页”。

- [ ] **Step 3：实现我的页**

第一版我的页包含：

- 手机号绑定状态。
- 积分余额。
- 我的发布入口占位。
- 安全提示。
- 平台规则入口占位。

手机号绑定使用微信手机号能力：

- 微信小程序端使用 Taro Button 的手机号授权能力获取 `code`。
- 前端调用 `POST /api/users/bind-wechat-phone`。
- 后端换取手机号后更新用户资料。
- H5 端暂不开放手机号绑定，页面提示“请在微信小程序中绑定手机号”。

- [ ] **Step 4：构建并提交**

运行：

```powershell
npm run miniapp:build:weapp
npm run miniapp:build:h5
git add apps/miniapp/src/pages/publish apps/miniapp/src/pages/mine apps/miniapp/src/services/contact.ts apps/miniapp/src/services/user.ts
git commit -m "feat: 实现发布页和我的页"
```

验收：

- 发布页完成前端校验。
- 发布成功后进入待审核状态。
- 我的页能展示用户基础状态。
- 微信小程序和 H5 都能构建。
- 发布页和我的页符合淡蓝主色、简洁大方、信息清晰的视觉要求。

---

### Task 7：搭建后端 API

**文件：**

- 新建：`server/package.json`
- 新建：`server/tsconfig.json`
- 新建：`server/src/app.ts`
- 新建：`server/src/routes/auth.ts`
- 新建：`server/src/routes/users.ts`
- 新建：`server/src/routes/posts.ts`
- 新建：`server/src/routes/contact.ts`
- 新建：`server/src/routes/reports.ts`
- 新建：`server/src/routes/admin.ts`
- 新建：`server/src/services/wechat.ts`
- 新建：`server/src/services/quota.ts`
- 新建：`server/src/storage/schema.sql`

- [ ] **Step 1：创建 Node API 服务**

建议第一版使用 Fastify 或 Express。选择标准：

- 团队熟悉 Express：用 Express。
- 希望更强类型和性能：用 Fastify。

计划默认使用 Express，减少学习成本。

`server/package.json`：

```json
{
  "name": "baishitong-server",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "tsx src/app.ts",
    "build": "tsc -p tsconfig.json"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^5.1.0",
    "mysql2": "^3.14.0"
  },
  "devDependencies": {
    "@types/cors": "^2.8.17",
    "@types/express": "^5.0.0",
    "tsx": "^4.19.0",
    "typescript": "^5"
  }
}
```

- [ ] **Step 2：实现基础路由**

`server/src/app.ts`：

```ts
import cors from "cors";
import express from "express";
import { authRouter } from "./routes/auth";
import { usersRouter } from "./routes/users";
import { postsRouter } from "./routes/posts";
import { contactRouter } from "./routes/contact";
import { reportsRouter } from "./routes/reports";
import { adminRouter } from "./routes/admin";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/posts", postsRouter);
app.use("/api/posts", contactRouter);
app.use("/api/reports", reportsRouter);
app.use("/api/admin", adminRouter);

app.get("/health", (_request, response) => {
  response.json({ ok: true });
});

app.listen(3000, () => {
  console.log("API server listening on http://localhost:3000");
});
```

- [ ] **Step 3：实现 MySQL schema 初版**

`server/src/storage/schema.sql` 至少包含：

- users。
- posts。
- contacts。
- point_transactions。
- reports。

帖子表需要包含 `post_type`，第一版固定为 `ride`，为后续招聘、二手等分类预留。字段类型按 MySQL 设计，主键可以先用字符串业务 ID，后续再视情况切换为自增 ID 或雪花 ID。

- [ ] **Step 4：实现微信登录和手机号绑定 API**

要求：

- `POST /api/auth/wechat-login` 接收微信登录 code，换取 openId，创建或更新用户，并返回平台 token。
- `POST /api/users/bind-wechat-phone` 接收微信手机号 code，后端调用微信接口换取手机号，写入 `users.phone` 和 `users.phone_bound`。
- H5 登录能力只预留接口位置，第一阶段不开放。

- [ ] **Step 5：实现帖子、联系和举报 API**

要求：

- `GET /api/posts` 只返回 `approved` 状态帖子。
- `POST /api/posts` 校验用户已绑定手机号，创建 `pending` 帖子。
- `POST /api/posts/:postId/contact` 校验免费次数/积分，成功后返回联系方式。
- `POST /api/reports` 创建待处理举报。

- [ ] **Step 6：构建并提交**

运行：

```powershell
npm install
npm --workspace server run build
git add server package.json package-lock.json
git commit -m "feat: 搭建顺风车 API 服务"
```

验收：

- `/health` 返回 `{ "ok": true }`。
- 核心路由符合接口契约。
- 业务规则在服务端执行，不依赖前端判断。
- 数据库使用 MySQL。
- 手机号绑定走微信手机号能力。

---

### Task 8：搭建运营后台

**文件：**

- 新建：`apps/admin/package.json`
- 新建：`apps/admin/index.html`
- 新建：`apps/admin/vite.config.ts`
- 新建：`apps/admin/src/main.ts`
- 新建：`apps/admin/src/api.ts`
- 新建：`apps/admin/src/App.vue`
- 新建：`apps/admin/src/pages/ReviewQueue.vue`
- 新建：`apps/admin/src/pages/PostManagement.vue`
- 新建：`apps/admin/src/pages/UserManagement.vue`
- 新建：`apps/admin/src/pages/ReportManagement.vue`

- [ ] **Step 1：创建后台应用**

后台使用 Vue3 + Vite + TypeScript + Ant Design Vue。这样后台可以快速获得表格、表单、弹窗、标签、分页、消息提示等运营后台常用组件，减少自研 UI 成本。

第一版页面：

- 审核台。
- 内容管理。
- 用户管理。
- 举报处理。

`apps/admin/package.json` 需要包含：

```json
{
  "name": "baishitong-admin",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite --host 127.0.0.1 --port 5173",
    "build": "vite build"
  },
  "dependencies": {
    "@vitejs/plugin-vue": "^5.2.0",
    "ant-design-vue": "^4.2.0",
    "vite": "^6.3.0",
    "typescript": "^5",
    "vue": "^3.5.0"
  }
}
```

`apps/admin/src/main.ts` 初始化 Vue 和 Ant Design Vue：

```ts
import Antd from "ant-design-vue";
import "ant-design-vue/dist/reset.css";
import { createApp } from "vue";
import App from "./App.vue";

createApp(App).use(Antd).mount("#app");
```

- [ ] **Step 2：实现审核台**

审核台功能：

- 获取待审核帖子。
- 使用 Ant Design Vue 的 `a-table` 展示供需类型、路线、时间、说明、手机号绑定状态。
- 支持通过。
- 支持拒绝并使用 `a-modal` 填写拒绝原因。

- [ ] **Step 3：实现内容、用户、举报页面初版**

第一版可以先做列表和基础操作：

- 内容管理：下架、恢复。
- 用户管理：封禁、解封、调整积分。
- 举报处理：标记已处理，并可下架帖子。

- [ ] **Step 4：构建并提交**

运行：

```powershell
npm run admin:build
git add apps/admin
git commit -m "feat: 搭建运营后台"
```

验收：

- 后台能构建。
- 审核台能完成通过/拒绝操作。
- 后台调用 HTTP API，不依赖小程序环境。
- 后台使用 Vue3 + Ant Design Vue，不使用 React。

---

### Task 9：补充验收清单

**文件：**

- 新建：`docs/qa/ride-mvp-manual-test.md`

- [ ] **Step 1：创建手工验收清单**

创建 `docs/qa/ride-mvp-manual-test.md`：

```markdown
# 顺风车 MVP 手工验收清单

## Taro 用户端

- 微信小程序构建成功。
- H5 构建成功。
- 首页能展示已审核帖子。
- 没有帖子时展示空状态。
- 发布页缺少必填项时展示中文提示。
- 提交发布后，帖子进入待审核，不立即展示到首页。
- 点击联系 TA 时，未绑定手机号会被拦截。
- 微信小程序端可以通过微信手机号能力完成手机号绑定。
- H5 端不会调用微信手机号能力，并提示到微信小程序绑定。
- 每天第一次联系使用免费次数。
- 超出免费次数后，优先提示使用积分；MVP 阶段积分由运营后台手动发放。
- 解锁成功后展示手机号和选填微信号。
- 举报入口可以提交举报。

## 运营后台

- 审核台能看到待审核帖子。
- 通过帖子后，帖子出现在用户端首页。
- 拒绝帖子后，用户可以看到拒绝状态和原因。
- 下架帖子后，帖子不再出现在首页。
- 可以查看用户积分余额。
- 可以人工调整积分。
- 可以处理举报。
- 后台使用 Vue3 + Ant Design Vue 组件实现表格、弹窗和表单。

## H5 兼容

- H5 首页可正常打开。
- H5 发布页可正常输入和提交。
- H5 不调用微信专有 API。
- 与微信小程序共用同一套 HTTP API。
```

- [ ] **Step 2：提交**

运行：

```powershell
git add docs/qa/ride-mvp-manual-test.md
git commit -m "docs: 增加顺风车 MVP 验收清单"
```

---

### Task 10：补充共享规则单元测试

**文件：**

- 新建：`packages/shared/tests/quota.test.ts`
- 新建：`packages/shared/tests/validation.test.ts`

- [ ] **Step 1：补充免费次数和积分测试**

创建 `packages/shared/tests/quota.test.ts`：

```ts
import { describe, expect, it } from "vitest";
import { decideContactCost, decidePublishCost } from "../src/quota";

describe("免费次数和积分规则", () => {
  it("每天第一次发布免费", () => {
    expect(decidePublishCost({ usedFreePublishesToday: 0, pointsBalance: 0 })).toEqual({
      allowed: true,
      costType: "free_quota",
      pointsCost: 0
    });
  });

  it("发布免费次数用完后消耗积分", () => {
    expect(decidePublishCost({ usedFreePublishesToday: 1, pointsBalance: 2 })).toEqual({
      allowed: true,
      costType: "points",
      pointsCost: 2
    });
  });

  it("每天第一次联系免费", () => {
    expect(decideContactCost({ usedFreeContactsToday: 0, pointsBalance: 0 })).toEqual({
      allowed: true,
      costType: "free_quota",
      pointsCost: 0
    });
  });

  it("联系免费次数用完后消耗更多积分", () => {
    expect(decideContactCost({ usedFreeContactsToday: 1, pointsBalance: 5 })).toEqual({
      allowed: true,
      costType: "points",
      pointsCost: 5
    });
  });
});
```

- [ ] **Step 2：补充发布与举报校验测试**

创建 `packages/shared/tests/validation.test.ts`：

```ts
import { describe, expect, it } from "vitest";
import { validateRidePostInput, validateReportInput } from "../src/validation";

describe("发布顺风车校验", () => {
  it("完整信息可以通过", () => {
    expect(validateRidePostInput({
      rideType: "driver_offer",
      origin: "老家县城",
      destination: "杭州东站",
      departureTime: "明天 18:30",
      content: "还有 2 个座，可带少量行李。",
      contactPhone: "13800138000",
      contactWechat: "wx-user"
    })).toEqual({ ok: true, errors: [] });
  });

  it("必填项缺失时返回中文错误", () => {
    expect(validateRidePostInput({
      rideType: "driver_offer",
      origin: "",
      destination: "",
      departureTime: "",
      content: "",
      contactPhone: ""
    })).toEqual({
      ok: false,
      errors: ["请填写出发地", "请填写目的地", "请填写出发时间", "请填写补充说明", "请填写手机号"]
    });
  });
});

describe("举报校验", () => {
  it("举报原因必须合法", () => {
    expect(validateReportInput({ reason: "bad", detail: "" })).toEqual({
      ok: false,
      errors: ["请选择举报原因"]
    });
  });
});
```

- [ ] **Step 3：运行测试并提交**

运行：

```powershell
npm test -- packages/shared/tests/quota.test.ts packages/shared/tests/validation.test.ts
git add packages/shared/tests
git commit -m "test: 补充顺风车共享规则测试"
```

验收：

- 单元测试通过。
- 测试覆盖免费发布、免费联系、积分消耗、发布校验和举报校验。

---

### Task 11：最终联调与验收

- [ ] **Step 1：构建 Taro 微信小程序**

```powershell
npm run miniapp:build:weapp
```

预期：构建成功，可用微信开发者工具打开 `apps/miniapp/dist`。

- [ ] **Step 2：构建 Taro H5**

```powershell
npm run miniapp:build:h5
```

预期：构建成功。

- [ ] **Step 3：构建运营后台**

```powershell
npm run admin:build
```

预期：构建成功。

- [ ] **Step 4：启动后端 API**

```powershell
npm run server:dev
```

预期：`http://localhost:3000/health` 返回 `{ "ok": true }`。

- [ ] **Step 5：运行共享测试**

```powershell
npm test
```

预期：所有 Vitest 测试通过。

- [ ] **Step 6：执行手工验收**

按照 `docs/qa/ride-mvp-manual-test.md` 执行。

预期：

- 用户端发布、审核、浏览、联系、举报闭环跑通。
- 后台审核、下架、积分调整和举报处理可用。
- 微信小程序和 H5 都能使用同一套业务接口。
- 后端使用 MySQL。

---

## 5. 自检记录

本计划已按产品设计文档覆盖以下要求：

- 第一版只做顺风车。
- 用户端用类似朋友圈的信息流呈现。
- 底层预留 `postType` 和 `tags`，支持后续分类扩展。
- 浏览低门槛，发布和联系需要绑定手机号。
- 手机号绑定使用微信手机号能力。
- 发布后先审核，通过后才展示。
- 每天免费发布 1 条、免费联系 1 次，超出后走积分解锁；MVP 阶段积分由运营后台手动发放。
- 微信激励视频广告不进入 MVP，后续上线阶段再接入。
- 联系解锁后展示手机号和选填微信号。
- 公众号自动发布不进入第一版。
- 后台覆盖审核、下架、举报、用户状态和积分调整。
- 后台使用 Vue3 + Ant Design Vue。
- 用户端使用 Taro，为 H5 兼容预留。

已确认的技术决策：

- 后端数据库使用 MySQL。
- 手机号绑定使用微信手机号能力。
- MVP 阶段先用运营后台手动发放积分，后续上线时再接入微信激励视频广告。
- 运营后台使用 Vue3 + Ant Design Vue。
