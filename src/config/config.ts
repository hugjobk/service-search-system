import dotenv from "dotenv";

dotenv.config();

interface Config {
  port: number;
  nodeEnv: string;
  jwtSecret: string;
  accessTokenTtl: number;
  refresTokenTtl: number;
  resetTokenTtl: number;
  dbHost: string;
  dbName: string;
  dbUsername: string;
  dbPassword: string;
}

export const config: Config = {
  port: Number(process.env.PORT) || 3000,
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET,
  accessTokenTtl: Number(process.env.ACCESS_TOKEN_TTL) || 5 * 60, // default: 5 minutes
  refresTokenTtl: Number(process.env.REFRESH_TOKEN_TTL) || 7 * 24 * 60 * 60, // default: 7 days
  resetTokenTtl: Number(process.env.RESET_TOKEN_TTL) || 5 * 60, // default: 5 minutes
  dbHost: process.env.DB_HOST,
  dbName: process.env.DB_NAME,
  dbUsername: process.env.DB_USERNAME,
  dbPassword: process.env.DB_PASSWORD,
};
