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
