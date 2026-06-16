import type { Request, Response, NextFunction } from "express";
import { findUserByToken } from "../storage/memory";

export function requireUser(request: Request, response: Response, next: NextFunction) {
  const token = request.header("authorization")?.replace(/^Bearer\s+/i, "");
  const user = token ? findUserByToken(token) : undefined;

  if (!user) {
    response.status(401).json({ message: "请先登录" });
    return;
  }

  request.user = user;
  next();
}

export function requireAdmin(_request: Request, _response: Response, next: NextFunction) {
  next();
}
