const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Company extends Model {}

Company.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    industry: { type: DataTypes.STRING, allowNull: true },
  },
  { sequelize, modelName: 'Company', tableName: 'companies', timestamps: true, updatedAt: false }
);

module.exports = Company;
