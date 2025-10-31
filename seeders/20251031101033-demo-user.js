'use strict';

const bcrypt = require("bcrypt");

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const data = [
      {
        id: 1,
        email: "test@example.com",
        username: "test",
        password_hash: bcrypt.hashSync("123456", 10),
        created_at: new Date(),
        updated_at: new Date()
      }
    ];
    await queryInterface.bulkInsert("users", data, {ignoreDuplicates: true});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete("users", null, {});
  }
};
