import { Transaction } from "sequelize";
import { ITransactionContext } from "src/common/transaction";
import { sequelize } from "src/config/database";
import { User } from "./user.model";

export interface IUserRepository<TX = any> {
  findById(userId: number): Promise<User>;

  findByEmail(email: string): Promise<User>;

  findByUsername(
    username: string,
    tx?: ITransactionContext<TX>,
    lock?: boolean
  ): Promise<User>;

  createUser(
    email: string,
    username: string,
    passwordHash: string
  ): Promise<User>;

  updatePasswordHash(
    userId: number,
    passwordHash: string,
    tokenRevokedAt: number,
    tx?: ITransactionContext<Transaction>
  ): Promise<void>;

  updateLocation(userId: number, lng: number, lat: number): Promise<void>;
}

export class UserRepository implements IUserRepository<Transaction> {
  async findById(id: number): Promise<User> {
    return await User.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<User> {
    return await User.findOne({ where: { email } });
  }

  async findByUsername(
    username: string,
    tx?: ITransactionContext<Transaction>,
    lock?: boolean
  ): Promise<User> {
    return await User.findOne({
      where: { username },
      transaction: tx?.transaction(),
      lock,
    });
  }

  async createUser(
    email: string,
    username: string,
    passwordHash: string
  ): Promise<User> {
    return await User.create({
      email,
      username,
      passwordHash,
    });
  }

  async updatePasswordHash(
    userId: number,
    passwordHash: string,
    tokenRevokedAt: number,
    tx?: ITransactionContext<Transaction>
  ): Promise<void> {
    await User.update(
      {
        passwordHash,
        tokenRevokedAt,
      },
      {
        where: { id: userId },
        transaction: tx?.transaction(),
      }
    );
  }

  async updateLocation(
    userId: number,
    lng: number,
    lat: number
  ): Promise<void> {
    await User.update(
      {
        location: sequelize.literal(
          `ST_PointFromText('POINT(${lng} ${lat})', 4326)`
        ),
      },
      { where: { id: userId } }
    );
  }
}

export const userRepo = new UserRepository();
