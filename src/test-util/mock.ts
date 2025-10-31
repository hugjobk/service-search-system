import { randomBytes, randomInt } from "crypto";
import { hashPassword } from "src/common/crypto";

export function mockUser() {
  const password = randomBytes(10).toString();
  const user = {
    id: randomInt(0, 1000000),
    email: randomBytes(10).toString(),
    username: randomBytes(10).toString(),
    passwordHash: hashPassword(password),
    tokenRevokedAt: undefined as number,
  };

  return { user, password };
}

export function mockLocationType() {
  return {
    id: randomInt(0, 1000000),
    name: randomBytes(10).toString(),
  };
}

export function mockLocation() {
  return {
    id: randomInt(0, 1000000),
    typeId: randomInt(0, 1000000),
    name: randomBytes(10).toString(),
    location: randomBytes(10).toString() as any,
  };
}

export function mockFavoriteLocation() {
  return {
    id: randomInt(0, 1000000),
    userId: randomInt(0, 1000000),
    locationId: randomInt(0, 1000000),
  };
}
