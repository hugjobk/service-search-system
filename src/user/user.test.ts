import { ITransactionManager } from "src/common/transaction";
import { mockUser } from "src/test-util/mock";
import { IUserRepository } from "./user.repository";
import { UserService } from "./user.service";

describe("User Service", () => {
  const setup = () => {
    const userRepo: IUserRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findByUsername: jest.fn(),
      createUser: jest.fn(),
      updatePasswordHash: jest.fn(),
      updateLocation: jest.fn(),
    };

    const txManager: ITransactionManager = {
      transaction: jest.fn(),
      execute: jest.fn().mockImplementation(async (task: any) => {
        return task({
          transaction: () => null,
          commit: async () => {},
          rollback: async () => {},
        });
      }),
    };

    const userSvc = new UserService(userRepo, txManager);

    return { userSvc, userRepo, txManager };
  };

  it("should find user by ID", async () => {
    const { userSvc, userRepo } = setup();

    const { user } = mockUser();

    (userRepo.findById as jest.Mock).mockResolvedValue(user);

    const result = await userSvc.findById(user.id);

    expect(userRepo.findById).toHaveBeenCalledWith(user.id);
    expect(result).toBe(user);
  });

  it("should find user by email", async () => {
    const { userSvc, userRepo } = setup();

    const { user } = mockUser();

    (userRepo.findByEmail as jest.Mock).mockResolvedValue(user);

    const result = await userSvc.findByEmail(user.email);

    expect(userRepo.findByEmail).toHaveBeenCalledWith(user.email);
    expect(result).toBe(user);
  });

  it("should find user by username", async () => {
    const { userSvc, userRepo } = setup();

    const { user } = mockUser();

    (userRepo.findByUsername as jest.Mock).mockResolvedValue(user);

    const result = await userSvc.findByUsername(user.username);

    expect(userRepo.findByUsername).toHaveBeenCalledWith(user.username);
    expect(result).toBe(user);
  });

  it("should create a new user", async () => {
    const { userSvc, userRepo } = setup();

    const { user, password } = mockUser();

    (userRepo.createUser as jest.Mock).mockResolvedValue(user);

    const result = await userSvc.createUser(
      user.email,
      user.username,
      password
    );

    expect(userRepo.createUser).toHaveBeenCalledWith(
      user.email,
      user.username,
      expect.any(String)
    );
    expect(result).toBe(user);
  });

  it("should update user password", async () => {
    const { userSvc, userRepo } = setup();

    const { user, password } = mockUser();
    const newPassword = "newpassword";

    (userRepo.findByUsername as jest.Mock).mockResolvedValue(user);

    await userSvc.updatePassword(user.username, password, newPassword);

    expect(userRepo.findByUsername).toHaveBeenCalledWith(
      user.username,
      expect.any(Object),
      true
    );
    expect(userRepo.updatePasswordHash).toHaveBeenCalledWith(
      user.id,
      expect.any(String),
      expect.any(Number),
      expect.any(Object)
    );
  });

  it("should not update password if user not found", async () => {
    const { userSvc, userRepo } = setup();

    const username = "nonexistentuser";
    const oldPassword = "oldpassword";
    const newPassword = "newpassword";

    (userRepo.findByUsername as jest.Mock).mockResolvedValue(null);

    await expect(
      userSvc.updatePassword(username, oldPassword, newPassword)
    ).rejects.toThrow("User not found");

    expect(userRepo.findByUsername).toHaveBeenCalledWith(
      username,
      expect.any(Object),
      true
    );
    expect(userRepo.updatePasswordHash).not.toHaveBeenCalled();
  });

  it("should not update password if old password is incorrect", async () => {
    const { userSvc, userRepo } = setup();

    const { user } = mockUser();
    const oldPassword = "wrongoldpassword";
    const newPassword = "newpassword";

    (userRepo.findByUsername as jest.Mock).mockResolvedValue(user);

    await expect(
      userSvc.updatePassword(user.username, oldPassword, newPassword)
    ).rejects.toThrow("Old password is incorrect");

    expect(userRepo.findByUsername).toHaveBeenCalledWith(
      user.username,
      expect.any(Object),
      true
    );
    expect(userRepo.updatePasswordHash).not.toHaveBeenCalled();
  });

  it("should update password unchecked", async () => {
    const { userSvc, userRepo } = setup();

    const userId = 1;
    const newPassword = "newPassword";

    await userSvc.updatePasswordUnchecked(userId, newPassword);

    expect(userRepo.updatePasswordHash).toHaveBeenCalledWith(
      userId,
      expect.any(String),
      expect.any(Number)
    );
  });

  it("should update location", async () => {
    const { userSvc, userRepo } = setup();

    const userId = 1;
    const lng = 2;
    const lat = 3;

    await userSvc.updateLocation(userId, lng, lat);

    expect(userRepo.updateLocation).toHaveBeenCalledWith(userId, lng, lat);
  });
});
