import { decideContactCost, decidePublishCost } from "@baishitong/shared/quota";
import type { UserProfile } from "@baishitong/shared/domain";
import {
  addPointTransaction,
  countTodayContacts,
  countTodayPublishes,
  updateUserPoints
} from "../storage/memory";
import { HttpError } from "../utils/httpError";

export function assertCanPublish(user: UserProfile) {
  const decision = decidePublishCost({
    usedFreePublishesToday: countTodayPublishes(user.userId),
    pointsBalance: user.pointsBalance
  });

  if (!decision.allowed) {
    throw new HttpError(403, "今日免费发布次数已用完，请联系运营获取积分");
  }

  if (decision.pointsCost > 0) {
    updateUserPoints(user.userId, -decision.pointsCost);
    addPointTransaction(user.userId, -decision.pointsCost, "发布顺风车");
  }

  return decision;
}

export function assertCanContact(user: UserProfile) {
  const decision = decideContactCost({
    usedFreeContactsToday: countTodayContacts(user.userId),
    pointsBalance: user.pointsBalance
  });

  if (!decision.allowed) {
    throw new HttpError(403, "免费联系次数已用完，请联系运营获取积分");
  }

  if (decision.pointsCost > 0) {
    updateUserPoints(user.userId, -decision.pointsCost);
    addPointTransaction(user.userId, -decision.pointsCost, "解锁联系方式");
  }

  return decision;
}
