'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  up: async (queryInterface) => {
    const hashed = await bcrypt.hash('password123', 10);

    await queryInterface.bulkInsert('users', [
      { name: 'Admin User', email: 'admin@demo.com', password: hashed, role: 'ADMIN', createdAt: new Date() },
      { name: 'Jane Sales', email: 'jane@demo.com', password: hashed, role: 'USER', createdAt: new Date() },
      { name: 'Raj Verma', email: 'raj@demo.com', password: hashed, role: 'USER', createdAt: new Date() },
    ]);

    await queryInterface.bulkInsert('companies', [
      { name: 'Acme Corp', industry: 'Manufacturing', createdAt: new Date() },
      { name: 'Globex Inc', industry: 'Technology', createdAt: new Date() },
    ]);

    await queryInterface.bulkInsert('contacts', [
      { name: 'Alice Johnson', email: 'alice@acme.com', phone: '9999900001', companyId: 1, createdAt: new Date() },
      { name: 'Bob Lee', email: 'bob@globex.com', phone: '9999900002', companyId: 2, createdAt: new Date() },
    ]);
  },

  down: async (queryInterface) => {
    await queryInterface.bulkDelete('contacts', null, {});
    await queryInterface.bulkDelete('companies', null, {});
    await queryInterface.bulkDelete('users', null, {});
  },
};
