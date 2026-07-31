const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/database');

class Contact extends Model {}

Contact.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: true },
    phone: { type: DataTypes.STRING, allowNull: true },
    companyId: { type: DataTypes.INTEGER, allowNull: true },
  },
  { sequelize, modelName: 'Contact', tableName: 'contacts', timestamps: true, updatedAt: false }
);

module.exports = Contact;
