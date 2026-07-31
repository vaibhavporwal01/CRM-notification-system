const { Contact, Company } = require('../models');

async function create(req, res, next) {
  try {
    const { name, email, phone, companyId } = req.body;
    if (!name) return res.status(400).json({ error: 'name is required' });
    const contact = await Contact.create({ name, email, phone, companyId: companyId || null });
    res.status(201).json(contact);
  } catch (err) {
    next(err);
  }
}

async function list(req, res, next) {
  try {
    const where = {};
    if (req.query.companyId) where.companyId = req.query.companyId;
    const contacts = await Contact.findAll({ where, include: [{ model: Company, attributes: ['id', 'name'] }], order: [['createdAt', 'DESC']] });
    res.json(contacts);
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const contact = await Contact.findByPk(req.params.id, { include: [Company] });
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    res.json(contact);
  } catch (err) {
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const contact = await Contact.findByPk(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    const { name, email, phone, companyId } = req.body;
    if (name !== undefined) contact.name = name;
    if (email !== undefined) contact.email = email;
    if (phone !== undefined) contact.phone = phone;
    if (companyId !== undefined) contact.companyId = companyId;
    await contact.save();
    res.json(contact);
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const contact = await Contact.findByPk(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    await contact.destroy();
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { create, list, getOne, update, remove };
