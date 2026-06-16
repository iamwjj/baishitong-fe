import type { UserProfile } from "@baishitong/shared/domain";
import { request } from "./http";

export function getCurrentUser() {
  return request<{ user: UserProfile }>({ url: "/api/users/me" });
}

export function bindWechatPhone(code: string) {
  return request<{ user: UserProfile }>({
    url: "/api/users/bind-wechat-phone",
    method: "POST",
    data: { code }
  });
}
