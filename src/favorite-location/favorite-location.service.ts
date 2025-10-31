import { Location } from "src/location/location.model";
import { FavoriteLocation } from "./favorite-location.model";
import {
  favLocRepo,
  IFavoriteLocationRepository,
} from "./favorite-location.repository";

export interface IFavoriteLocationService {
  addFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<FavoriteLocation>;

  removeFavoriteLocation(userId: number, locationId: number): Promise<void>;

  getFavoriteLocations(userId: number): Promise<Location[]>;
}

export class FavoriteLocationService implements IFavoriteLocationService {
  constructor(private readonly favLocRepo: IFavoriteLocationRepository) {}

  async addFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<FavoriteLocation> {
    return await this.favLocRepo.addFavoriteLocation(userId, locationId);
  }

  async removeFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<void> {
    await this.favLocRepo.removeFavoriteLocation(userId, locationId);
  }

  async getFavoriteLocations(userId: number): Promise<Location[]> {
    return await this.favLocRepo.getFavoriteLocations(userId);
  }
}

export const favLocSvc = new FavoriteLocationService(favLocRepo);
