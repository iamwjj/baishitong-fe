import type { ContactCostType } from "./domain";

export interface CostDecision {
  allowed: boolean;
  costType: ContactCostType;
  pointsCost: number;
}

export function decidePublishCost(input: {
  usedFreePublishesToday: number;
  pointsBalance: number;
}): CostDecision {
  if (input.usedFreePublishesToday < 1) {
    return { allowed: true, costType: "free_quota", pointsCost: 0 };
  }

  return {
    allowed: input.pointsBalance >= 2,
    costType: "points",
    pointsCost: 2
  };
}

export function decideContactCost(input: {
  usedFreeContactsToday: number;
  pointsBalance: number;
}): CostDecision {
  if (input.usedFreeContactsToday < 1) {
    return { allowed: true, costType: "free_quota", pointsCost: 0 };
  }

  return {
    allowed: input.pointsBalance >= 5,
    costType: "points",
    pointsCost: 5
  };
}
