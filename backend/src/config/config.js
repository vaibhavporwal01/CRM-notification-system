require('dotenv').config();

// Sequelize CLI reads this file for migrations/seeders.
// Parses DATABASE_URL so we only need to manage one env var.
function parseUrl(url) {
  if (!url) return {};
  const u = new URL(url);
  return {
    username: u.username,
    password: u.password,
    database: u.pathname.replace('/', ''),
    host: u.hostname,
    port: u.port || 5432,
    dialect: 'postgres',
  };
}

const base = parseUrl(process.env.DATABASE_URL);

module.exports = {
  development: { ...base, logging: false },
  test: { ...base, database: (base.database || 'crm_notify') + '_test', logging: false },
  production: { ...base, logging: false, dialectOptions: { ssl: { require: true, rejectUnauthorized: false } } },
};
