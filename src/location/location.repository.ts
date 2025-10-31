import { QueryTypes } from "sequelize";
import { sequelize } from "src/config/database";
import { Location } from "./location.model";

export interface ILocationRepository {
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

export class LocationRepository implements ILocationRepository {
  async addLocation(
    typeId: number,
    name: string,
    lng: number,
    lat: number
  ): Promise<Location> {
    return await Location.create({
      typeId,
      name,
      location: sequelize.literal(
        `ST_PointFromText('POINT(${lng} ${lat})', 4326)`
      ),
    });
  }

  async search(
    lng: number,
    lat: number,
    radius: number,
    typeId?: number,
    name?: string
  ): Promise<Location[]> {
    let query =
      "SELECT id, type_id, name, location, ST_Distance_Sphere(location, ST_SRID(POINT(?, ?), 4326)) AS distance FROM locations WHERE ST_Distance_Sphere(location, ST_SRID(POINT(?, ?), 4326)) <= ?";
    const values: any[] = [lng, lat, lng, lat, radius];

    if (typeId) {
      query += " AND type_id = ?";
      values.push(typeId);
    }
    if (name) {
      query += " AND LOWER(name) LIKE ?";
      values.push(`%${name.toLowerCase()}%`);
    }

    return await sequelize.query<Location>(
      { query, values },
      { type: QueryTypes.SELECT }
    );
  }
}

export const locRepo = new LocationRepository();
