import { DataTypes, Model } from "sequelize";
import { sequelize } from "src/config/database";

export class User extends Model {
  id: number;
  email: string;
  username: string;
  passwordHash: string;
  tokenRevokedAt?: number; // Tokens issued before this timestamp will be revoked
  location?: any;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    tokenRevokedAt: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    location: {
      type: "POINT SRID 4326",
      // type: DataTypes.GEOMETRY("POINT",4326),
      allowNull: true,
    },
  },
  {
    sequelize,
    underscored: true,
  }
);
