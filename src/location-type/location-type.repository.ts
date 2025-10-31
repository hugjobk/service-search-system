import { LocationType } from "./location-type.model";

export interface ILocationTypeRepository {
  addLocationType(name: string): Promise<LocationType>;
}

export class LocationTypeRepository implements ILocationTypeRepository {
  async addLocationType(name: string): Promise<LocationType> {
    return await LocationType.create({ name });
  }
}

export const locTypeRepo = new LocationTypeRepository();
