import { Transaction } from "sequelize";
import { sequelize } from "src/config/database";

export interface ITransactionContext<TX = any> {
  transaction(): TX;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

export class TransactionContext implements ITransactionContext<Transaction> {
  constructor(private readonly tx: Transaction) {}

  transaction(): Transaction {
    return this.tx;
  }

  async commit(): Promise<void> {
    await this.tx.commit();
  }

  async rollback(): Promise<void> {
    await this.tx.rollback();
  }
}

export interface ITransactionManager<TX = any> {
  transaction(): Promise<ITransactionContext<TX>>;
  execute<T>(task: (tx: ITransactionContext<TX>) => Promise<T>): Promise<T>;
}

export class TransactionManager implements ITransactionManager<Transaction> {
  async transaction(): Promise<ITransactionContext<Transaction>> {
    const tx = await sequelize.transaction();
    return new TransactionContext(tx);
  }

  async execute<T>(
    task: (tx: ITransactionContext<Transaction>) => Promise<T>
  ): Promise<T> {
    const tx = await this.transaction();
    try {
      const result = await task(tx);
      await tx.commit();
      return result;
    } catch (error) {
      await tx.rollback();
      throw error;
    }
  }
}

export const txManager = new TransactionManager();
