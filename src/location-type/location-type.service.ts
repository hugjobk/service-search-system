import { LocationType } from "./location-type.model";
import {
  ILocationTypeRepository,
  locTypeRepo,
} from "./location-type.repository";

export interface ILocationTypeService {
  addLocationType(name: string): Promise<LocationType>;
}

export class LocationTypeService implements ILocationTypeService {
  constructor(private readonly locTypeRepo: ILocationTypeRepository) {}

  async addLocationType(name: string): Promise<LocationType> {
    return await this.locTypeRepo.addLocationType(name);
  }
}

export const locTypeSvc = new LocationTypeService(locTypeRepo);
