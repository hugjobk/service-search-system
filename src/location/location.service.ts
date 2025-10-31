import { Location } from "./location.model";
import { ILocationRepository, locRepo } from "./location.repository";

export interface ILocationService {
  addLocation(
    typeId: number,
    name: string,
    lng: number,
    lat: number
  ): Promise<Location>;

  search(
    lng: number,
    lat: number,
    radius: number,
    typeId?: number,
    name?: string
  ): Promise<Location[]>;
}

export class LocationService implements ILocationService {
  constructor(private readonly locRepo: ILocationRepository) {}

  async addLocation(
    typeId: number,
    name: string,
    lng: number,
    lat: number
  ): Promise<Location> {
    return await this.locRepo.addLocation(typeId, name, lng, lat);
  }

  async search(
    lng: number,
    lat: number,
    radius: number,
    typeId?: number,
    name?: string
  ): Promise<Location[]> {
    return await this.locRepo.search(lng, lat, radius, typeId, name);
  }
}

export const locSvc = new LocationService(locRepo);
