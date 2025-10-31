import { DataTypes, Model } from "sequelize";
import { sequelize } from "src/config/database";
import { Location } from "src/location/location.model";
import { User } from "src/user/user.model";

export class FavoriteLocation extends Model {
  id: number;
  userId: number;
  locationId: number;
}

FavoriteLocation.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    locationId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    sequelize,
    underscored: true,
    timestamps: false,
  }
);

User.belongsToMany(Location, { through: FavoriteLocation });
Location.belongsToMany(User, { through: FavoriteLocation });
