import type { ReportReason, RidePost, UserProfile } from "@baishitong/shared/domain";

export interface ReportRecord {
  reportId: string;
  postId: string;
  reason: ReportReason;
  detail: string;
  reporterUserId: string;
  status: "pending" | "resolved";
  createdAt: string;
  resolvedAt?: string;
}

export interface ContactRecord {
  contactId: string;
  postId: string;
  userId: string;
  createdAt: string;
}

export interface PointTransaction {
  transactionId: string;
  userId: string;
  amount: number;
  reason: string;
  createdAt: string;
}

const now = () => new Date().toISOString();
const todayPrefix = () => new Date().toISOString().slice(0, 10);
const id = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

const users = new Map<string, UserProfile>();
const tokens = new Map<string, string>();
const openIds = new Map<string, string>();
const posts = new Map<string, RidePost>();
const contacts: ContactRecord[] = [];
const reports = new Map<string, ReportRecord>();
const pointTransactions: PointTransaction[] = [];

const seedUser: UserProfile = {
  userId: "u_seed",
  nickname: "同乡用户",
  avatar: "https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=160&q=80",
  phoneBound: true,
  phone: "13800138000",
  pointsBalance: 120,
  status: "normal"
};

users.set(seedUser.userId, seedUser);
tokens.set("dev-token", seedUser.userId);

const seedPosts: RidePost[] = [
  {
    postId: "p_001",
    postType: "ride",
    tags: [],
    rideType: "driver_offer",
    origin: "桐乡市区",
    destination: "杭州东站",
    departureTime: "明天 18:30",
    content: "还有2个座，可带小件行李。走高速，大约1.5小时",
    images: [],
    contactPhone: "13800138000",
    contactWechat: "chen-ride",
    authorUserId: seedUser.userId,
    authorNickname: "小陈",
    authorAvatar: seedUser.avatar,
    status: "approved",
    createdAt: now(),
    updatedAt: now(),
    approvedAt: now()
  },
  {
    postId: "p_002",
    postType: "ride",
    tags: [],
    rideType: "passenger_request",
    origin: "杭州东站",
    destination: "老家县城",
    departureTime: "今晚 20:00",
    content: "1人，时间可商量，少量行李。",
    images: [],
    contactPhone: "13800138001",
    authorUserId: seedUser.userId,
    authorNickname: "阿敏",
    authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
    status: "approved",
    createdAt: now(),
    updatedAt: now(),
    approvedAt: now()
  }
];

seedPosts.forEach((post) => posts.set(post.postId, post));

export function findUserByToken(token: string) {
  const userId = tokens.get(token);
  return userId ? users.get(userId) : undefined;
}

export function upsertUserFromWechat(input: { openId: string; nickname?: string; avatar?: string }) {
  const existingUserId = openIds.get(input.openId);
  const existing = existingUserId ? users.get(existingUserId) : undefined;

  if (existing) {
    const updated = {
      ...existing,
      nickname: input.nickname || existing.nickname,
      avatar: input.avatar || existing.avatar
    };
    users.set(updated.userId, updated);
    return { user: updated, token: getOrCreateToken(updated.userId) };
  }

  const user: UserProfile = {
    userId: id("u"),
    nickname: input.nickname || "同乡用户",
    avatar: input.avatar,
    phoneBound: false,
    pointsBalance: 0,
    status: "normal"
  };

  users.set(user.userId, user);
  openIds.set(input.openId, user.userId);

  return { user, token: getOrCreateToken(user.userId) };
}

export function bindPhone(userId: string, phone: string) {
  const user = users.get(userId);
  if (!user) throw new Error("用户不存在");

  const updated = { ...user, phone, phoneBound: true };
  users.set(userId, updated);
  return updated;
}

export function listUsers() {
  return [...users.values()];
}

export function updateUserPoints(userId: string, amount: number) {
  const user = users.get(userId);
  if (!user) throw new Error("用户不存在");

  const updated = { ...user, pointsBalance: Math.max(0, user.pointsBalance + amount) };
  users.set(userId, updated);
  return updated;
}

export function addPointTransaction(userId: string, amount: number, reason: string) {
  pointTransactions.unshift({ transactionId: id("pt"), userId, amount, reason, createdAt: now() });
}

export function createPost(input: Omit<RidePost, "postId" | "postType" | "tags" | "images" | "status" | "createdAt" | "updatedAt">) {
  const createdAt = now();
  const post: RidePost = {
    ...input,
    postId: id("p"),
    postType: "ride",
    tags: [],
    images: [],
    status: "pending",
    createdAt,
    updatedAt: createdAt
  };

  posts.set(post.postId, post);
  return post;
}

export function listPosts(status?: RidePost["status"]) {
  return [...posts.values()]
    .filter((post) => (status ? post.status === status : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function findPost(postId: string) {
  return posts.get(postId);
}

export function reviewPost(postId: string, decision: "approved" | "rejected", rejectReason?: string) {
  const post = posts.get(postId);
  if (!post) throw new Error("帖子不存在");

  const updated: RidePost = {
    ...post,
    status: decision,
    rejectReason: decision === "rejected" ? rejectReason || "不符合发布规则" : undefined,
    approvedAt: decision === "approved" ? now() : post.approvedAt,
    updatedAt: now()
  };

  posts.set(postId, updated);
  return updated;
}

export function removePost(postId: string) {
  const post = posts.get(postId);
  if (!post) throw new Error("帖子不存在");

  const updated: RidePost = { ...post, status: "removed", removedAt: now(), updatedAt: now() };
  posts.set(postId, updated);
  return updated;
}

export function createContact(postId: string, userId: string) {
  contacts.unshift({ contactId: id("c"), postId, userId, createdAt: now() });
}

export function countTodayContacts(userId: string) {
  return contacts.filter((contact) => contact.userId === userId && contact.createdAt.startsWith(todayPrefix())).length;
}

export function countTodayPublishes(userId: string) {
  return [...posts.values()].filter((post) => post.authorUserId === userId && post.createdAt.startsWith(todayPrefix())).length;
}

export function createReport(input: Omit<ReportRecord, "reportId" | "status" | "createdAt">) {
  const report: ReportRecord = { ...input, reportId: id("r"), status: "pending", createdAt: now() };
  reports.set(report.reportId, report);
  return report;
}

export function listReports() {
  return [...reports.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function resolveReport(reportId: string) {
  const report = reports.get(reportId);
  if (!report) throw new Error("举报不存在");

  const updated: ReportRecord = { ...report, status: "resolved", resolvedAt: now() };
  reports.set(reportId, updated);
  return updated;
}

function getOrCreateToken(userId: string) {
  const existing = [...tokens.entries()].find(([, value]) => value === userId)?.[0];
  if (existing) return existing;

  const token = id("token");
  tokens.set(token, userId);
  return token;
}
