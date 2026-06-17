import { describe, expect, it } from "vitest";
import { decideContactCost, decidePublishCost } from "../src/quota";

describe("免费次数和积分规则", () => {
  it("每天第一次发布免费", () => {
    expect(decidePublishCost({ usedFreePublishesToday: 0, pointsBalance: 0 })).toEqual({
      allowed: true,
      costType: "free_quota",
      pointsCost: 0
    });
  });

  it("发布免费次数用完后消耗积分", () => {
    expect(decidePublishCost({ usedFreePublishesToday: 1, pointsBalance: 2 })).toEqual({
      allowed: true,
      costType: "points",
      pointsCost: 2
    });
  });

  it("积分不足时不能继续发布", () => {
    expect(decidePublishCost({ usedFreePublishesToday: 1, pointsBalance: 1 })).toEqual({
      allowed: false,
      costType: "points",
      pointsCost: 2
    });
  });

  it("每天第一次联系免费", () => {
    expect(decideContactCost({ usedFreeContactsToday: 0, pointsBalance: 0 })).toEqual({
      allowed: true,
      costType: "free_quota",
      pointsCost: 0
    });
  });

  it("联系免费次数用完后消耗更多积分", () => {
    expect(decideContactCost({ usedFreeContactsToday: 1, pointsBalance: 5 })).toEqual({
      allowed: true,
      costType: "points",
      pointsCost: 5
    });
  });
});
