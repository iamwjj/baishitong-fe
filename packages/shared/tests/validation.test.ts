import { describe, expect, it } from "vitest";
import { validateReportInput, validateRidePostInput } from "../src/validation";

describe("发布顺风车校验", () => {
  it("完整信息可以通过", () => {
    expect(
      validateRidePostInput({
        rideType: "driver_offer",
        origin: "老家县城",
        destination: "杭州东站",
        departureTime: "明天 18:30",
        content: "还有 2 个座，可带少量行李。",
        contactPhone: "13800138000",
        contactWechat: "wx-user"
      })
    ).toEqual({ ok: true, errors: [] });
  });

  it("必填项缺失时返回中文错误", () => {
    expect(
      validateRidePostInput({
        rideType: "driver_offer",
        origin: "",
        destination: "",
        departureTime: "",
        content: "",
        contactPhone: ""
      })
    ).toEqual({
      ok: false,
      errors: ["请填写出发地", "请填写目的地", "请填写出发时间", "请填写补充说明", "请填写手机号"]
    });
  });

  it("行程类型必须合法", () => {
    expect(
      validateRidePostInput({
        rideType: "bad",
        origin: "桐乡",
        destination: "杭州",
        departureTime: "明天",
        content: "1人",
        contactPhone: "13800138000"
      })
    ).toEqual({ ok: false, errors: ["请选择车找人或人找车"] });
  });
});

describe("举报校验", () => {
  it("举报原因必须合法", () => {
    expect(validateReportInput({ reason: "bad", detail: "" })).toEqual({
      ok: false,
      errors: ["请选择举报原因"]
    });
  });

  it("合法举报原因可以通过", () => {
    expect(validateReportInput({ reason: "fraud", detail: "要求提前转账" })).toEqual({
      ok: true,
      errors: []
    });
  });
});
