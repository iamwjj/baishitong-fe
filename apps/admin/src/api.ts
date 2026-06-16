import type { RidePost, UserProfile } from "@baishitong/shared/domain";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export interface ReportRecord {
  reportId: string;
  postId: string;
  reason: string;
  detail: string;
  reporterUserId: string;
  status: "pending" | "resolved";
  createdAt: string;
}

async function request<T>(path: string, options: RequestInit = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({ message: "请求失败" }));
    throw new Error(data.message || "请求失败");
  }

  return response.json() as Promise<T>;
}

export function listPendingPosts() {
  return request<{ items: RidePost[] }>("/api/admin/posts/pending");
}

export function listAllPosts() {
  return request<{ items: RidePost[] }>("/api/admin/posts");
}

export function reviewPost(postId: string, decision: "approved" | "rejected", rejectReason = "") {
  return request<{ post: RidePost }>(`/api/admin/posts/${postId}/review`, {
    method: "POST",
    body: JSON.stringify({ decision, rejectReason })
  });
}

export function removePost(postId: string) {
  return request<{ post: RidePost }>(`/api/admin/posts/${postId}/remove`, { method: "POST" });
}

export function listUsers() {
  return request<{ items: UserProfile[] }>("/api/admin/users");
}

export function adjustUserPoints(userId: string, amount: number, reason: string) {
  return request<{ user: UserProfile }>(`/api/admin/users/${userId}/points`, {
    method: "POST",
    body: JSON.stringify({ amount, reason })
  });
}

export function listReports() {
  return request<{ items: ReportRecord[] }>("/api/admin/reports");
}

export function resolveReport(reportId: string, postId: string, removePostAfterResolve: boolean) {
  return request<{ report: ReportRecord }>(`/api/admin/reports/${reportId}/resolve`, {
    method: "POST",
    body: JSON.stringify({ postId, removePost: removePostAfterResolve })
  });
}
