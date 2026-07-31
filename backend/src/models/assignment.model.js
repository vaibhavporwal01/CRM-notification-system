const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Assignment extends Model {}

// targetType + targetId is the polymorphic pointer to a Company or Contact.
// companyId/contactId are kept alongside (nullable, whichever applies) purely
// so we get real FK constraints + cascade delete + easy eager-loading,
// without needing a separate join table per target type.
Assignment.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    targetType: { type: DataTypes.ENUM('COMPANY', 'CONTACT'), allowNull: false },
    targetId: { type: DataTypes.INTEGER, allowNull: false },
    companyId: { type: DataTypes.INTEGER, allowNull: true },
    contactId: { type: DataTypes.INTEGER, allowNull: true },
    role: {
      type: DataTypes.ENUM('OWNER', 'COLLABORATOR', 'VIEWER'),
      allowNull: false,
      defaultValue: 'OWNER',
    },
  },
  { sequelize, modelName: 'Assignment', tableName: 'assignments', timestamps: true, updatedAt: false }
);

module.exports = Assignment;
