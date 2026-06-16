import { Router } from "express";
import { exchangeWechatLoginCode } from "../services/wechat";
import { upsertUserFromWechat } from "../storage/memory";

export const authRouter = Router();

authRouter.post("/wechat-login", async (request, response, next) => {
  try {
    const { code, nickname, avatar } = request.body as {
      code?: string;
      nickname?: string;
      avatar?: string;
    };

    if (!code) {
      response.status(400).json({ message: "缺少微信登录 code" });
      return;
    }

    const { openId } = await exchangeWechatLoginCode({ code });
    const result = upsertUserFromWechat({ openId, nickname, avatar });

    response.json(result);
  } catch (error) {
    next(error);
  }
});
