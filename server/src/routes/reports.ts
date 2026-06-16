import { Router } from "express";
import { validateReportInput } from "@baishitong/shared/validation";
import { requireUser } from "../middleware/auth";
import { createReport, findPost } from "../storage/memory";

export const reportsRouter = Router();

reportsRouter.post("/", requireUser, (request, response) => {
  const validation = validateReportInput(request.body);
  if (!validation.ok) {
    response.status(400).json({ message: validation.errors.join("，"), errors: validation.errors });
    return;
  }

  const post = findPost(request.body.postId);
  if (!post) {
    response.status(404).json({ message: "帖子不存在" });
    return;
  }

  const report = createReport({
    postId: request.body.postId,
    reason: request.body.reason,
    detail: request.body.detail || "",
    reporterUserId: request.user!.userId
  });

  response.status(201).json({ reportId: report.reportId, status: report.status });
});
