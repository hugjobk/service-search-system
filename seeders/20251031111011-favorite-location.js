'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const data = [
      {
        user_id: 1,
        location_id: 1,
      },
      {
        user_id: 1,
        location_id: 3,
      },
    ];
    await queryInterface.bulkInsert("favorite_locations", data, {ignoreDuplicates: true});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("favorite_locations", null, {});
  }
};
