const assignmentService = require('../services/assignment.service');

async function create(req, res, next) {
  try {
    const { userId, targetType, targetId, role } = req.body;
    if (!userId || !targetType || !targetId) {
      return res.status(400).json({ error: 'userId, targetType, and targetId are required' });
    }
    const assignment = await assignmentService.assignUser({ userId, targetType, targetId, role });
    res.status(201).json(assignment);
  } catch (err) {
    next(err);
  }
}

async function listForTarget(req, res, next) {
  try {
    const { targetType, targetId } = req.query;
    if (!targetType || !targetId) {
      return res.status(400).json({ error: 'targetType and targetId query params are required' });
    }
    const assignments = await assignmentService.listForTarget(targetType, targetId);
    res.json(assignments);
  } catch (err) {
    next(err);
  }
}

module.exports = { create, listForTarget };
