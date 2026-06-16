import { Router } from "express";
import { requireUser } from "../middleware/auth";
import { exchangeWechatPhoneCode } from "../services/wechat";
import { bindPhone } from "../storage/memory";

export const usersRouter = Router();

usersRouter.get("/me", requireUser, (request, response) => {
  response.json({ user: request.user });
});

usersRouter.post("/bind-wechat-phone", requireUser, async (request, response, next) => {
  try {
    const { code } = request.body as { code?: string };

    if (!code) {
      response.status(400).json({ message: "缺少微信手机号 code" });
      return;
    }

    const { phone } = await exchangeWechatPhoneCode({ code });
    const user = bindPhone(request.user!.userId, phone);

    response.json({ user });
  } catch (error) {
    next(error);
  }
});
