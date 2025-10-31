import { NextFunction, Request, Response } from "express";
import { extractTokenFromRequest } from "src/common/token";
import { authSvc, IAuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly authSvc: IAuthService) {}

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, password } = req.body;
      const tokens = await this.authSvc.login(username, password);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  }

  async refreshTokens(req: Request, res: Response, next: NextFunction) {
    try {
      const { refreshToken } = req.body;
      const tokens = await this.authSvc.refreshTokens(refreshToken);
      res.json(tokens);
    } catch (error) {
      next(error);
    }
  }

  async requestResetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      await this.authSvc.requestResetPassword(email);
      res.json("Received your request. Please check your email.");
    } catch (error) {
      next(error);
    }
  }

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const token = extractTokenFromRequest(req);
      const { newPassword } = req.body;
      await this.authSvc.resetPassword(token, newPassword);
      res.json("Password updated successfully");
    } catch (error) {
      next(error);
    }
  }
}

export const authCtrl = new AuthController(authSvc);
