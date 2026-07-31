const { User } = require('../models');

async function list(req, res, next) {
  try {
    const users = await User.findAll({ attributes: ['id', 'name', 'email', 'role'], order: [['name', 'ASC']] });
    res.json(users);
  } catch (err) {
    next(err);
  }
}

module.exports = { list };
