import { Transaction } from "sequelize";
import { hashPassword, verifyPassword } from "src/common/crypto";
import { AppError } from "src/common/error";
import { ITransactionManager, txManager } from "src/common/transaction";
import { User } from "src/user/user.model";
import { IUserRepository, userRepo } from "./user.repository";

export interface IUserService {
  findById(userId: number): Promise<User>;

  findByEmail(email: string): Promise<User>;

  findByUsername(username: string): Promise<User>;

  createUser(email: string, username: string, password: string): Promise<User>;

  updatePassword(
    username: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void>;

  updatePasswordUnchecked(userId: number, newPassword: string): Promise<void>;

  updateLocation(userId: number, lng: number, lat: number): Promise<void>;
}

export class UserService implements IUserService {
  constructor(
    private readonly userRepo: IUserRepository,
    private readonly txManager: ITransactionManager<Transaction>
  ) {}
  async findById(id: number): Promise<User> {
    return await this.userRepo.findById(id);
  }

  async findByEmail(email: string): Promise<User> {
    return await this.userRepo.findByEmail(email);
  }

  async findByUsername(username: string): Promise<User> {
    return await this.userRepo.findByUsername(username);
  }

  async createUser(
    email: string,
    username: string,
    password: string
  ): Promise<User> {
    return await this.userRepo.createUser(
      email,
      username,
      hashPassword(password)
    );
  }

  async updatePassword(
    username: string,
    oldPassword: string,
    newPassword: string
  ): Promise<void> {
    await this.txManager.execute(async (tx) => {
      const user = await this.userRepo.findByUsername(username, tx, true);
      if (!user) throw AppError.notFound("User not found");

      const isValid = verifyPassword(oldPassword, user.passwordHash);
      if (!isValid) throw AppError.unauthorized("Old password is incorrect");

      await this.userRepo.updatePasswordHash(
        user.id,
        hashPassword(newPassword),
        Math.floor(Date.now() / 1000),
        tx
      );
    });
  }

  async updatePasswordUnchecked(
    userId: number,
    newPassword: string
  ): Promise<void> {
    await this.userRepo.updatePasswordHash(
      userId,
      hashPassword(newPassword),
      Math.floor(Date.now() / 1000)
    );
  }

  async updateLocation(
    userId: number,
    lng: number,
    lat: number
  ): Promise<void> {
    await this.userRepo.updateLocation(userId, lng, lat);
  }
}

export const userSvc = new UserService(userRepo, txManager);
