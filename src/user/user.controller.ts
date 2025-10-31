import type { NextFunction, Request, Response } from "express";
import { AppError } from "src/common/error";
import { IUserService, userSvc } from "./user.service";

export class UserController {
  constructor(private readonly userSvc: IUserService) {}

  async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, username, password } = req.body;
      const newUser = await this.userSvc.createUser(email, username, password);
      newUser.passwordHash = undefined;
      res.status(201).json(newUser);
    } catch (error) {
      next(error);
    }
  }

  async getUser(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = Number(req.params.id);
      const user = await this.userSvc.findById(userId);
      if (!user) throw AppError.notFound("User not found");
      user.passwordHash = undefined;
      res.status(201).json(user);
    } catch (error) {
      next(error);
    }
  }

  async updatePassword(req: Request, res: Response, next: NextFunction) {
    try {
      const { username, oldPassword, newPassword } = req.body;
      await this.userSvc.updatePassword(username, oldPassword, newPassword);
      res.status(200).send("Password updated successfully");
    } catch (error) {
      next(error);
    }
  }

  async updateLocation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req["userId"];
      const { lng, lat } = req.body;
      await this.userSvc.updateLocation(userId, lng, lat);
      res.status(200).send("Location updated successfully");
    } catch (error) {
      next(error);
    }
  }
}

export const userCtrl = new UserController(userSvc);
