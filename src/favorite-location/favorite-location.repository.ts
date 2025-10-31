import { QueryTypes, Transaction } from "sequelize";
import { sequelize } from "src/config/database";
import { Location } from "src/location/location.model";
import { FavoriteLocation } from "./favorite-location.model";

export interface IFavoriteLocationRepository<TX = any> {
  addFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<FavoriteLocation>;

  removeFavoriteLocation(userId: number, locationId: number): Promise<void>;

  getFavoriteLocations(userId: number): Promise<Location[]>;
}

export class FavoriteLocationRepository
  implements IFavoriteLocationRepository<Transaction>
{
  async addFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<FavoriteLocation> {
    return await FavoriteLocation.create({ userId, locationId });
  }

  async removeFavoriteLocation(
    userId: number,
    locationId: number
  ): Promise<void> {
    await FavoriteLocation.destroy({ where: { userId, locationId } });
  }

  async getFavoriteLocations(userId: number): Promise<Location[]> {
    return await sequelize.query<Location>(
      {
        query:
          "SELECT locations.id, locations.type_id AS typeId, locations.name, locations.location, locations.created_at AS createdAt, locations.updated_at AS updatedAt FROM favorite_locations JOIN locations ON favorite_locations.location_id = locations.id WHERE user_id = ?",
        values: [userId],
      },
      { type: QueryTypes.SELECT }
    );
  }
}

export const favLocRepo = new FavoriteLocationRepository();
