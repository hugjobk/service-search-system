'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('favorite_locations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      user_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: "users",
          key: "id"
        }
      },
      location_id: {
        allowNull: false,
        type: Sequelize.INTEGER,
        references: {
          model: "locations",
          key: "id"
        }
      }
    });
    await queryInterface.addIndex("favorite_locations", ["user_id", "location_id"], {unique: true});
    await queryInterface.addIndex("favorite_locations", ["location_id"]);
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('favorite_locations');
  }
};