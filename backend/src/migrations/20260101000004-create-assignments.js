'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('assignments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: { model: 'users', key: 'id' },
        onDelete: 'CASCADE',
      },
      targetType: { type: Sequelize.ENUM('COMPANY', 'CONTACT'), allowNull: false },
      targetId: { type: Sequelize.INTEGER, allowNull: false },
      companyId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'companies', key: 'id' },
        onDelete: 'CASCADE',
      },
      contactId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: { model: 'contacts', key: 'id' },
        onDelete: 'CASCADE',
      },
      role: {
        type: Sequelize.ENUM('OWNER', 'COLLABORATOR', 'VIEWER'),
        allowNull: false,
        defaultValue: 'OWNER',
      },
      createdAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.NOW },
    });
    await queryInterface.addIndex('assignments', ['targetType', 'targetId']);
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable('assignments');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_assignments_targetType";');
    await queryInterface.sequelize.query('DROP TYPE IF EXISTS "enum_assignments_role";');
  },
};
