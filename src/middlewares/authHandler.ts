import type { NextFunction, Request, Response } from "express";
import { authSvc, TokenType } from "src/auth/auth.service";
import { extractTokenFromRequest } from "src/common/token";

export const authHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const token = extractTokenFromRequest(req);
  try {
    const payload = await authSvc.verifyToken(token, TokenType.ACCESS);
    req["userId"] = payload.userId;
    next();
  } catch (error) {
    next(error);
  }
};
