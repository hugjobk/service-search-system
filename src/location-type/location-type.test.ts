import { mockLocationType } from "src/test-util/mock";
import { ILocationTypeRepository } from "./location-type.repository";
import { LocationTypeService } from "./location-type.service";

describe("Location Type Service", () => {
  const setup = () => {
    const locTypeRepo: ILocationTypeRepository = {
      addLocationType: jest.fn(),
    };

    const locTypeSvc = new LocationTypeService(locTypeRepo);

    return { locTypeSvc, locTypeRepo };
  };

  it("should add location type", async () => {
    const { locTypeSvc, locTypeRepo } = setup();

    const locType = mockLocationType();

    (locTypeRepo.addLocationType as jest.Mock).mockResolvedValue(locType);

    const result = await locTypeSvc.addLocationType(locType.name);

    expect(locTypeRepo.addLocationType).toHaveBeenCalledWith(locType.name);
    expect(result).toBe(locType);
  });
});
