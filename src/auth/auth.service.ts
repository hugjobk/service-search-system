import * as jwt from "jsonwebtoken";
import { verifyPassword } from "src/common/crypto";
import { AppError } from "src/common/error";
import { config } from "src/config/config";
import { IMailService, mailSvc } from "src/mail/mail.service";
import { IUserService, userSvc } from "src/user/user.service";

export enum TokenType {
  ACCESS = 1,
  REFRESH = 2,
  RESET_PASSWORD = 3,
}

export interface TokenPayload {
  type: TokenType;
  userId: number;
  iat: number;
  exp: number;
}

export interface IAuthService {
  generateToken(
    type: TokenType,
    userId: number,
    iat: number,
    exp: number
  ): string;

  verifyToken(token: string, type: TokenType): Promise<TokenPayload>;

  login(
    username: string,
    password: string
  ): Promise<{ accessToken: string; refreshToken: string }>;

  refreshTokens(
    refreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }>;

  requestResetPassword(email: string): Promise<void>;

  resetPassword(token: string, newPassword: string): Promise<void>;
}

export interface AuthConfig {
  jwtSecret: string;
  accessTokenTtl: number;
  refreshTokenTtl: number;
  resetTokenTtl: number;
}

export class AuthService implements IAuthService {
  constructor(
    private readonly config: AuthConfig,
    private readonly userSvc: IUserService,
    private readonly mailSvc: IMailService
  ) {}

  generateToken(
    type: TokenType,
    userId: number,
    iat: number,
    exp: number
  ): string {
    return jwt.sign(
      {
        type,
        userId,
        iat,
        exp,
      },
      this.config.jwtSecret
    );
  }

  async verifyToken(token: string, type: TokenType): Promise<TokenPayload> {
    let payload: TokenPayload;

    try {
      payload = jwt.verify(token, this.config.jwtSecret) as TokenPayload;
    } catch (error) {
      if (error.message == "jwt expired")
        throw AppError.unauthorized("Token expired");
      else throw AppError.unauthorized("Invalid token");
    }

    if (payload.type !== type)
      throw AppError.unauthorized("Token type mismatch");

    // Check if refresh token is revoked.
    // Access tokens are not revoked because they are short-lived.
    if (payload.type === TokenType.REFRESH) {
      const user = await this.userSvc.findById(payload.userId);
      if (!user) throw AppError.notFound("User not found");

      if (user.tokenRevokedAt && payload.iat <= user.tokenRevokedAt)
        throw AppError.unauthorized("Token revoked");
    }

    return payload;
  }

  async login(
    username: string,
    password: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const user = await this.userSvc.findByUsername(username);
    if (!user) throw AppError.notFound("User not found");

    const isValid = verifyPassword(password, user.passwordHash);
    if (!isValid) throw AppError.unauthorized("Invalid credentials");

    const now = Math.floor(new Date().getTime() / 1000);

    const accessToken = this.generateToken(
      TokenType.ACCESS,
      user.id,
      now,
      now + this.config.accessTokenTtl
    );

    const refreshToken = this.generateToken(
      TokenType.REFRESH,
      user.id,
      now,
      now + this.config.refreshTokenTtl
    );

    return { accessToken, refreshToken };
  }

  async refreshTokens(
    refreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const payload = await this.verifyToken(refreshToken, TokenType.REFRESH);

    const iat = Math.floor(new Date().getTime() / 1000);

    const newAccessToken = this.generateToken(
      TokenType.ACCESS,
      payload.userId,
      iat,
      iat + this.config.accessTokenTtl
    );

    const newRefreshToken = this.generateToken(
      TokenType.REFRESH,
      payload.userId,
      iat,
      iat + this.config.refreshTokenTtl
    );

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async requestResetPassword(email: string): Promise<void> {
    const user = await this.userSvc.findByEmail(email);
    if (!user) throw AppError.notFound("Email not found");

    const iat = Math.floor(new Date().getTime() / 1000);
    const exp = iat + 5 * 60; // Token expires after 5 minutes

    const token = this.generateToken(
      TokenType.RESET_PASSWORD,
      user.id,
      iat,
      exp
    );

    const subject = "Reset your password";
    // TODO: Should send a link to a web page including this token to reset password
    const content = `Please reset your password with this token: ${token}`;

    await this.mailSvc.sendMail(email, subject, content);
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    const payload = await this.verifyToken(token, TokenType.RESET_PASSWORD);

    await this.userSvc.updatePasswordUnchecked(payload.userId, newPassword);
  }
}

const authConfig: AuthConfig = {
  jwtSecret: config.jwtSecret,
  accessTokenTtl: config.accessTokenTtl,
  refreshTokenTtl: config.refresTokenTtl,
  resetTokenTtl: config.resetTokenTtl,
};

export const authSvc = new AuthService(authConfig, userSvc, mailSvc);
