'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const data = [
      {
        id: 1,
        name: "Cafe",
        created_at: new Date(),
        updated_at: new Date()
      },
      {
        id: 2,
        name: "Eatery",
        created_at: new Date(),
        updated_at: new Date()
      }
    ];
    await queryInterface.bulkInsert("location_types", data, {ignoreDuplicates: true});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("location_types", null, {});
  }
};
