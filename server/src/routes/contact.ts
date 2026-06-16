import { Router } from "express";
import { requireUser } from "../middleware/auth";
import { assertCanContact } from "../services/quota";
import { createContact, findPost } from "../storage/memory";

export const contactRouter = Router();

contactRouter.post("/:postId/contact", requireUser, (request, response, next) => {
  try {
    const user = request.user!;

    if (!user.phoneBound) {
      response.status(403).json({ message: "联系前请先绑定手机号" });
      return;
    }

    const postId = String(request.params.postId);
    const post = findPost(postId);
    if (!post || post.status !== "approved") {
      response.status(404).json({ message: "帖子不存在或暂不可联系" });
      return;
    }

    const decision = assertCanContact(user);
    createContact(post.postId, user.userId);

    response.json({
      contactPhone: post.contactPhone,
      contactWechat: post.contactWechat,
      costType: decision.costType,
      pointsCost: decision.pointsCost
    });
  } catch (error) {
    next(error);
  }
});
