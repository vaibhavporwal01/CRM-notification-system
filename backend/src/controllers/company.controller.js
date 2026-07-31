const { Company, Contact } = require('../models');

async function create(req, res, next) {
  try {
    const { name, industry } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const company = await Company.create({ name, industry });
    res.status(201).json(company);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const companies = await Company.findAll({ include: [{ model: Contact, attributes: ['id', 'name'] }], order: [['createdAt', 'DESC']] });
    res.json(companies);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const company = await Company.findByPk(req.params.id, { include: [Contact] });
    if (!company) return res.status(404).json({ error: 'Company not found' });
    res.json(company);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    const { name, industry } = req.body;
    if (name !== undefined) company.name = name;
    if (industry !== undefined) company.industry = industry;
    await company.save();
    res.json(company);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const company = await Company.findByPk(req.params.id);
    if (!company) return res.status(404).json({ error: 'Company not found' });
    await company.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getOne, update, remove };
