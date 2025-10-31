import { IMailService } from "src/mail/mail.service";
import { mockUser } from "src/test-util/mock";
import { IUserService } from "src/user/user.service";
import { AuthConfig, AuthService, TokenType } from "./auth.service";

describe("Auth Service", () => {
  const setup = () => {
    const config: AuthConfig = {
      jwtSecret: "testsecret",
      accessTokenTtl: 300,
      refreshTokenTtl: 86400,
      resetTokenTtl: 300,
    };

    const userSvc: IUserService = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findByUsername: jest.fn(),
      createUser: jest.fn(),
      updatePassword: jest.fn(),
      updatePasswordUnchecked: jest.fn(),
      updateLocation: jest.fn(),
    };

    const mailSvc: IMailService = {
      sendMail: jest.fn(),
    };

    const authSvc = new AuthService(config, userSvc, mailSvc);

    return { authSvc, userSvc, mailSvc, config };
  };

  it("should generate and verify access token", async () => {
    const { authSvc, config } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.accessTokenTtl;

    const token = authSvc.generateToken(TokenType.ACCESS, userId, iat, exp);
    const payload = await authSvc.verifyToken(token, TokenType.ACCESS);

    expect(payload.userId).toBe(userId);
    expect(payload.type).toBe(TokenType.ACCESS);
    expect(payload.iat).toBe(iat);
    expect(payload.exp).toBe(exp);
  });

  it("should generate and verify refresh token", async () => {
    const { authSvc, userSvc, config } = setup();

    const { user } = mockUser();
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.refreshTokenTtl;

    (userSvc.findById as jest.Mock).mockResolvedValue(user);

    const token = authSvc.generateToken(TokenType.REFRESH, user.id, iat, exp);
    const payload = await authSvc.verifyToken(token, TokenType.REFRESH);

    expect(payload.userId).toBe(user.id);
    expect(payload.type).toBe(TokenType.REFRESH);
    expect(payload.iat).toBe(iat);
    expect(payload.exp).toBe(exp);

    expect(userSvc.findById).toHaveBeenCalledWith(user.id);
  });

  it("should throw error if token is expired", async () => {
    const { authSvc } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat;

    const token = authSvc.generateToken(TokenType.ACCESS, userId, iat, exp);

    await expect(authSvc.verifyToken(token, TokenType.ACCESS)).rejects.toThrow(
      "Token expired"
    );
  });

  it("should throw error if token type mismatches", async () => {
    const { authSvc, config } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.accessTokenTtl;

    const token = authSvc.generateToken(TokenType.ACCESS, userId, iat, exp);

    await expect(authSvc.verifyToken(token, TokenType.REFRESH)).rejects.toThrow(
      "Token type mismatch"
    );
  });

  it("should login user and return tokens", async () => {
    const { authSvc, userSvc } = setup();

    const { user, password } = mockUser();

    (userSvc.findByUsername as jest.Mock).mockResolvedValue(user);

    const tokens = await authSvc.login(user.username, password);
    expect(tokens).toHaveProperty("accessToken");
    expect(tokens).toHaveProperty("refreshToken");

    expect(userSvc.findByUsername).toHaveBeenCalledWith(user.username);
  });

  it("should not login if user not found", async () => {
    const { authSvc, userSvc, config } = setup();

    const username = "nonexistent";
    const password = "password";

    (userSvc.findByUsername as jest.Mock).mockResolvedValue(null);

    await expect(authSvc.login(username, password)).rejects.toThrow(
      "User not found"
    );

    expect(userSvc.findByUsername).toHaveBeenCalledWith(username);
  });

  it("should not login if password is invalid", async () => {
    const { authSvc, userSvc, config } = setup();

    const { user } = mockUser();
    const wrongPassword = "wrongpassword";

    (userSvc.findByUsername as jest.Mock).mockResolvedValue(user);

    await expect(authSvc.login(user.username, wrongPassword)).rejects.toThrow(
      "Invalid credentials"
    );

    expect(userSvc.findByUsername).toHaveBeenCalledWith(user.username);
  });

  it("should refresh tokens", async () => {
    const { authSvc, userSvc, config } = setup();

    const { user } = mockUser();
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.refreshTokenTtl;

    (userSvc.findById as jest.Mock).mockResolvedValue(user);

    const refreshToken = authSvc.generateToken(
      TokenType.REFRESH,
      user.id,
      iat,
      exp
    );

    const tokens = await authSvc.refreshTokens(refreshToken);
    expect(tokens).toHaveProperty("accessToken");
    expect(tokens).toHaveProperty("refreshToken");

    expect(userSvc.findById).toHaveBeenCalledWith(user.id);
  });

  it("should not refresh tokens with different token type", async () => {
    const { authSvc, config } = setup();

    const now = Math.floor(Date.now() / 1000);
    const exp = now + config.accessTokenTtl;
    const { user } = mockUser();

    const accessToken = authSvc.generateToken(
      TokenType.ACCESS,
      user.id,
      now,
      exp
    );

    await expect(authSvc.refreshTokens(accessToken)).rejects.toThrow(
      "Token type mismatch"
    );
  });

  it("should not refresh tokens if user not found", async () => {
    const { authSvc, userSvc, config } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.refreshTokenTtl;

    (userSvc.findById as jest.Mock).mockResolvedValue(null);

    const refreshToken = authSvc.generateToken(
      TokenType.REFRESH,
      userId,
      iat,
      exp
    );

    await expect(authSvc.refreshTokens(refreshToken)).rejects.toThrow(
      "User not found"
    );

    expect(userSvc.findById).toHaveBeenCalledWith(userId);
  });

  it("should not refresh tokens if refresh token is revoked", async () => {
    const { authSvc, userSvc, config } = setup();

    const { user } = mockUser();
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.refreshTokenTtl;

    user.tokenRevokedAt = iat + 1; // Tokens issued before iat + 1 are revoked

    (userSvc.findById as jest.Mock).mockResolvedValue(user);

    const refreshToken = authSvc.generateToken(
      TokenType.REFRESH,
      user.id,
      iat,
      exp
    );

    await expect(authSvc.refreshTokens(refreshToken)).rejects.toThrow(
      "Token revoked"
    );

    expect(userSvc.findById).toHaveBeenCalledWith(user.id);
  });

  it("should receive email after requesting reset password", async () => {
    const { authSvc, userSvc, mailSvc } = setup();

    const { user } = mockUser();

    (userSvc.findByEmail as jest.Mock).mockResolvedValue(user);

    await authSvc.requestResetPassword(user.email);

    expect(userSvc.findByEmail).toHaveBeenCalledWith(user.email);
    expect(mailSvc.sendMail).toHaveBeenCalledWith(
      user.email,
      expect.any(String),
      expect.any(String)
    );
  });

  it("should throw error if requesting reset password for non-existent email", async () => {
    const { authSvc, userSvc, mailSvc } = setup();

    const email = "nonexistentemail";

    (userSvc.findByEmail as jest.Mock).mockResolvedValue(null);

    await expect(authSvc.requestResetPassword(email)).rejects.toThrow(
      "Email not found"
    );

    expect(userSvc.findByEmail).toHaveBeenCalledWith(email);
    expect(mailSvc.sendMail).not.toHaveBeenCalled();
  });

  it("should reset password", async () => {
    const { authSvc, userSvc, mailSvc, config } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.resetTokenTtl;

    const token = authSvc.generateToken(
      TokenType.RESET_PASSWORD,
      userId,
      iat,
      exp
    );
    const newPassword = "newPassword";

    await authSvc.resetPassword(token, newPassword);

    expect(userSvc.updatePasswordUnchecked).toHaveBeenCalledWith(
      userId,
      newPassword
    );
  });

  it("should not reset password with different token type", async () => {
    const { authSvc, userSvc, mailSvc, config } = setup();

    const userId = 1;
    const iat = Math.floor(Date.now() / 1000);
    const exp = iat + config.resetTokenTtl;

    const token = authSvc.generateToken(TokenType.ACCESS, userId, iat, exp);
    const newPassword = "newPassword";

    await expect(authSvc.resetPassword(token, newPassword)).rejects.toThrow(
      "Token type mismatch"
    );

    expect(userSvc.updatePasswordUnchecked).not.toHaveBeenCalled();
  });
});
