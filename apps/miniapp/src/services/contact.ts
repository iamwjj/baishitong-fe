import type { ContactUnlockResult } from "@baishitong/shared/domain";
import { request } from "./http";

export function unlockContact(postId: string) {
  return request<ContactUnlockResult>({
    url: `/api/posts/${postId}/contact`,
    method: "POST"
  });
}
