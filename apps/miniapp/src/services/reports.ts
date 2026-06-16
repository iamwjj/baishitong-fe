import type { ReportInput } from "@baishitong/shared/validation";
import { request } from "./http";

export function reportPost(data: ReportInput & { postId: string }) {
  return request<{ reportId: string; status: "pending" }>({
    url: "/api/reports",
    method: "POST",
    data
  });
}
