const sequelize = require('../config/database');
const User = require('./user.model');
const Company = require('./company.model');
const Contact = require('./contact.model');
const Assignment = require('./assignment.model');
const Notification = require('./notification.model');

// Company <-> Contact
Company.hasMany(Contact, { foreignKey: 'companyId', onDelete: 'SET NULL' });
Contact.belongsTo(Company, { foreignKey: 'companyId' });

// User <-> Assignment
User.hasMany(Assignment, { foreignKey: 'userId', onDelete: 'CASCADE' });
Assignment.belongsTo(User, { foreignKey: 'userId' });

// Company/Contact <-> Assignment (nullable direct FKs, cascade cleans up)
Company.hasMany(Assignment, { foreignKey: 'companyId', onDelete: 'CASCADE' });
Assignment.belongsTo(Company, { foreignKey: 'companyId' });

Contact.hasMany(Assignment, { foreignKey: 'contactId', onDelete: 'CASCADE' });
Assignment.belongsTo(Contact, { foreignKey: 'contactId' });

// User <-> Notification
User.hasMany(Notification, { foreignKey: 'userId', onDelete: 'CASCADE' });
Notification.belongsTo(User, { foreignKey: 'userId' });

module.exports = { sequelize, User, Company, Contact, Assignment, Notification };
