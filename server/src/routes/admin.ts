import { Router } from "express";
import { requireAdmin } from "../middleware/auth";
import {
  addPointTransaction,
  listPosts,
  listReports,
  listUsers,
  removePost,
  resolveReport,
  reviewPost,
  updateUserPoints
} from "../storage/memory";

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get("/posts/pending", (_request, response) => {
  response.json({ items: listPosts("pending") });
});

adminRouter.get("/posts", (_request, response) => {
  response.json({ items: listPosts() });
});

adminRouter.post("/posts/:postId/review", (request, response, next) => {
  try {
    const { decision, rejectReason } = request.body as {
      decision?: "approved" | "rejected";
      rejectReason?: string;
    };

    if (decision !== "approved" && decision !== "rejected") {
      response.status(400).json({ message: "审核结果不正确" });
      return;
    }

    response.json({ post: reviewPost(request.params.postId, decision, rejectReason) });
  } catch (error) {
    next(error);
  }
});

adminRouter.post("/posts/:postId/remove", (request, response, next) => {
  try {
    response.json({ post: removePost(request.params.postId) });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/users", (_request, response) => {
  response.json({ items: listUsers() });
});

adminRouter.post("/users/:userId/points", (request, response, next) => {
  try {
    const amount = Number(request.body.amount || 0);
    const reason = String(request.body.reason || "运营调整");

    if (!Number.isFinite(amount) || amount === 0) {
      response.status(400).json({ message: "积分调整数量不正确" });
      return;
    }

    const user = updateUserPoints(request.params.userId, amount);
    addPointTransaction(request.params.userId, amount, reason);

    response.json({ user });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/reports", (_request, response) => {
  response.json({ items: listReports() });
});

adminRouter.post("/reports/:reportId/resolve", (request, response, next) => {
  try {
    if (request.body.removePost && request.body.postId) {
      removePost(request.body.postId);
    }

    response.json({ report: resolveReport(request.params.reportId) });
  } catch (error) {
    next(error);
  }
});
