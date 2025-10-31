import { DataTypes, Model } from "sequelize";
import { sequelize } from "src/config/database";

export class LocationType extends Model {
  id: number;
  name: string;
}

LocationType.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    underscored: true,
  }
);
