import type { ReportReason, RideType } from "./domain";

export interface ValidationResult {
  ok: boolean;
  errors: string[];
}

export interface RidePostInput {
  rideType: string;
  origin: string;
  destination: string;
  departureTime: string;
  content: string;
  contactPhone: string;
  contactWechat?: string;
}

export interface ReportInput {
  reason: string;
  detail: string;
}

const rideTypes: RideType[] = ["driver_offer", "passenger_request"];
const reportReasons: ReportReason[] = ["fake", "harassment", "fraud", "ad", "other"];

export function validateRidePostInput(input: RidePostInput): ValidationResult {
  const errors: string[] = [];

  if (!rideTypes.includes(input.rideType as RideType)) errors.push("请选择车找人或人找车");
  if (!input.origin.trim()) errors.push("请填写出发地");
  if (!input.destination.trim()) errors.push("请填写目的地");
  if (!input.departureTime.trim()) errors.push("请填写出发时间");
  if (!input.content.trim()) errors.push("请填写补充说明");
  if (!input.contactPhone.trim()) errors.push("请填写手机号");

  return { ok: errors.length === 0, errors };
}

export function validateReportInput(input: ReportInput): ValidationResult {
  if (!reportReasons.includes(input.reason as ReportReason)) {
    return { ok: false, errors: ["请选择举报原因"] };
  }

  return { ok: true, errors: [] };
}
