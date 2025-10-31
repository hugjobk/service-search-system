import { mockFavoriteLocation } from "src/test-util/mock";
import { IFavoriteLocationRepository } from "./favorite-location.repository";
import { FavoriteLocationService } from "./favorite-location.service";

describe("Favorite Location Service", () => {
  const setup = () => {
    const favLocRepo: IFavoriteLocationRepository = {
      addFavoriteLocation: jest.fn(),
      removeFavoriteLocation: jest.fn(),
      getFavoriteLocations: jest.fn(),
    };

    const favLocSvc = new FavoriteLocationService(favLocRepo);

    return { favLocSvc, favLocRepo };
  };

  it("should add favorite location", async () => {
    const { favLocSvc, favLocRepo } = setup();

    const favLoc = mockFavoriteLocation();

    (favLocRepo.addFavoriteLocation as jest.Mock).mockResolvedValue(favLoc);

    const result = await favLocSvc.addFavoriteLocation(
      favLoc.userId,
      favLoc.locationId
    );

    expect(favLocRepo.addFavoriteLocation).toHaveBeenCalledWith(
      favLoc.userId,
      favLoc.locationId
    );
    expect(result).toBe(favLoc);
  });

  it("should remove favorite location", async () => {
    const { favLocSvc, favLocRepo } = setup();

    const userId = 1;
    const locationId = 2;

    await favLocSvc.removeFavoriteLocation(userId, locationId);

    expect(favLocRepo.removeFavoriteLocation).toHaveBeenCalledWith(
      userId,
      locationId
    );
  });

  it("should get favorite locations", async () => {
    const { favLocSvc, favLocRepo } = setup();

    const userId = 1;
    const expectedResult = [mockFavoriteLocation(), mockFavoriteLocation()];

    (favLocRepo.getFavoriteLocations as jest.Mock).mockResolvedValue(
      expectedResult
    );

    const result = await favLocSvc.getFavoriteLocations(userId);

    expect(favLocRepo.getFavoriteLocations).toHaveBeenCalledWith(userId);
    expect(result).toBe(expectedResult);
  });
});
