import { mockLocation } from "src/test-util/mock";
import { ILocationRepository } from "./location.repository";
import { LocationService } from "./location.service";

describe("Location Service", () => {
  const setup = () => {
    const locRepo: ILocationRepository = {
      addLocation: jest.fn(),
      search: jest.fn(),
    };

    const locSvc = new LocationService(locRepo);

    return { locSvc, locRepo };
  };

  it("should add location", async () => {
    const { locSvc, locRepo } = setup();

    const loc = mockLocation();
    const lng = 1;
    const lat = 2;

    (locRepo.addLocation as jest.Mock).mockResolvedValue(loc);

    const result = await locSvc.addLocation(loc.typeId, loc.name, lng, lat);

    expect(locRepo.addLocation).toHaveBeenCalledWith(
      loc.typeId,
      loc.name,
      lng,
      lat
    );
    expect(result).toBe(loc);
  });

  it("should search location", async () => {
    const { locSvc, locRepo } = setup();

    const lng = 1;
    const lat = 2;
    const radius = 100;
    const typeId = 10;
    const name = "testname";
    const expectedResult = [mockLocation(), mockLocation()];

    (locRepo.search as jest.Mock).mockResolvedValue(expectedResult);

    const result = await locSvc.search(lng, lat, radius, typeId, name);

    expect(locRepo.search).toHaveBeenCalledWith(lng, lat, radius, typeId, name);
    expect(result).toBe(expectedResult);
  });
});
