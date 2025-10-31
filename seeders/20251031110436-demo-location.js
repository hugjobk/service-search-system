'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const data = [
      {
        id: 1,
        type_id: 1,
        name: "Highland",
        location: Sequelize.literal("ST_PointFromText('POINT(1 1)', 4326)"),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        type_id: 1,
        name: "Starbuck",
        location: Sequelize.literal("ST_PointFromText('POINT(1 1.0001)', 4326)"),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 3,
        type_id: 2,
        name: "McDonald",
        location: Sequelize.literal("ST_PointFromText('POINT(1.0001 1.0001)', 4326)"),
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 4,
        type_id: 2,
        name: "KFC",
        location: Sequelize.literal("ST_PointFromText('POINT(1.0002 1.0001)', 4326)"),
        created_at: new Date(),
        updated_at: new Date()
      }
    ];
    await queryInterface.bulkInsert("locations", data, {ignoreDuplicates: true});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("locations", null, {});
  }
};
