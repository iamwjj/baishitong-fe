import type { RidePost } from "@baishitong/shared/domain";
import type { RidePostInput } from "@baishitong/shared/validation";
import { request } from "./http";

export function listApprovedPosts() {
  return request<{ items: RidePost[]; nextCursor: string }>({ url: "/api/posts" });
}

export function createRidePost(data: RidePostInput) {
  return request<{ postId: string; status: RidePost["status"] }>({
    url: "/api/posts",
    method: "POST",
    data
  });
}
