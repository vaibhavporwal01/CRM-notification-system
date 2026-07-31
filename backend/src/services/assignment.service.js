const { Assignment, Company, Contact, User } = require('../models');
const notificationService = require('./notification.service');

async function assignUser({ userId, targetType, targetId, role = 'OWNER' }) {
  const user = await User.findByPk(userId);
  if (!user) {
    const err = new Error('Target user does not exist');
    err.status = 404;
    throw err;
  }

  let target;
  if (targetType === 'COMPANY') {
    target = await Company.findByPk(targetId);
  } else if (targetType === 'CONTACT') {
    target = await Contact.findByPk(targetId);
  } else {
    const err = new Error("targetType must be 'COMPANY' or 'CONTACT'");
    err.status = 400;
    throw err;
  }

  if (!target) {
    const err = new Error(`${targetType} with id ${targetId} not found`);
    err.status = 404;
    throw err;
  }

  const assignment = await Assignment.create({
    userId,
    targetType,
    targetId,
    role,
    companyId: targetType === 'COMPANY' ? targetId : null,
    contactId: targetType === 'CONTACT' ? targetId : null,
  });

  // The core "instant notification on assignment" requirement from the spec.
  await notificationService.createAndDeliver({
    userId,
    type: 'ASSIGNMENT',
    message: `You have been assigned to ${target.name} as ${role.toLowerCase()}.`,
    metadata: { assignmentId: assignment.id, targetType, targetId, targetName: target.name },
  });

  return assignment;
}

async function listForTarget(targetType, targetId) {
  return Assignment.findAll({ where: { targetType, targetId }, include: [{ model: User, attributes: ['id', 'name', 'email'] }] });
}

module.exports = { assignUser, listForTarget };
