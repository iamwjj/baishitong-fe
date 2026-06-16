import type { UserProfile } from "@baishitong/shared/domain";

declare global {
  namespace Express {
    interface Request {
      user?: UserProfile;
    }
  }
}

export {};
