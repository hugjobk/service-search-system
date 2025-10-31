import { DataTypes, Model } from "sequelize";
import { sequelize } from "src/config/database";
import { LocationType } from "src/location-type/location-type.model";

export class Location extends Model {
  id: number;
  typeId: number;
  name: string;
  location: any;
}

Location.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    typeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    location: {
      type: "POINT SRID 4326",
      // type: DataTypes.GEOMETRY("POINT", 4326),
      allowNull: false,
    },
  },
  {
    sequelize,
    underscored: true,
    // indexes: [
    //   {
    //     fields: ["location"],
    //     using: "SPATIAL",
    //   },
    // ],
  }
);

Location.belongsTo(LocationType, { foreignKey: "typeId" });
