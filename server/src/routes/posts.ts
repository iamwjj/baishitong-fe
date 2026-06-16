import { Router } from "express";
import { validateRidePostInput } from "@baishitong/shared/validation";
import { requireUser } from "../middleware/auth";
import { assertCanPublish } from "../services/quota";
import { createPost, listPosts } from "../storage/memory";

export const postsRouter = Router();

postsRouter.get("/", (_request, response) => {
  response.json({
    items: listPosts("approved").map((post) => ({
      ...post,
      contactPhone: undefined,
      contactWechat: undefined
    })),
    nextCursor: ""
  });
});

postsRouter.post("/", requireUser, (request, response, next) => {
  try {
    const user = request.user!;

    if (!user.phoneBound) {
      response.status(403).json({ message: "发布前请先绑定手机号" });
      return;
    }

    const validation = validateRidePostInput(request.body);
    if (!validation.ok) {
      response.status(400).json({ message: validation.errors.join("，"), errors: validation.errors });
      return;
    }

    assertCanPublish(user);

    const post = createPost({
      rideType: request.body.rideType,
      origin: request.body.origin,
      destination: request.body.destination,
      departureTime: request.body.departureTime,
      content: request.body.content,
      contactPhone: request.body.contactPhone,
      contactWechat: request.body.contactWechat,
      authorUserId: user.userId,
      authorNickname: user.nickname,
      authorAvatar: user.avatar
    });

    response.status(201).json({ postId: post.postId, status: post.status });
  } catch (error) {
    next(error);
  }
});
