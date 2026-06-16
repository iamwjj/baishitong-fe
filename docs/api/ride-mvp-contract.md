# 顺风车 MVP 接口契约

## 通用约定

- 所有接口使用 JSON。
- 用户端接口通过 `Authorization: Bearer <token>` 识别用户。
- 后台接口第一版预留运营 token，MVP 本地联调可先用固定值。
- 时间字段第一版允许使用自然文本，后期再统一为标准时间选择器。

## 用户端接口

### POST /api/auth/wechat-login

微信小程序登录。后端用微信 `code` 换取 openId，创建或更新用户，并返回平台 token。

请求：

```json
{
  "code": "wx-login-code",
  "nickname": "用户昵称",
  "avatar": "https://example.com/avatar.png"
}
```

响应：

```json
{
  "token": "platform-token",
  "user": {
    "userId": "u_001",
    "nickname": "用户昵称",
    "phoneBound": false,
    "pointsBalance": 0,
    "status": "normal"
  }
}
```

### POST /api/users/bind-wechat-phone

使用微信手机号能力绑定手机号。小程序端通过手机号授权按钮拿到 `code`，后端用该 code 换取手机号并写入用户资料。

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

### GET /api/users/me

获取当前用户资料。

### GET /api/posts

获取已审核顺风车信息流。

响应：

```json
{
  "items": [],
  "nextCursor": ""
}
```

### POST /api/posts

发布顺风车，提交后进入待审核。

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

解锁联系方式。每天第一次联系免费；免费次数用完后消耗积分。

### POST /api/reports

举报帖子。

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

获取待审核帖子。

### GET /api/admin/posts

获取全部帖子。

### POST /api/admin/posts/:postId/review

通过或拒绝帖子。

请求：

```json
{
  "decision": "approved",
  "rejectReason": ""
}
```

### POST /api/admin/posts/:postId/remove

下架帖子。

### GET /api/admin/users

获取用户列表。

### POST /api/admin/users/:userId/points

人工调整积分。

请求：

```json
{
  "amount": 10,
  "reason": "人工补偿"
}
```

### GET /api/admin/reports

获取举报列表。

### POST /api/admin/reports/:reportId/resolve

标记举报已处理，可选下架对应帖子。
