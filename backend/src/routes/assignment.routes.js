const express = require('express');
const assignmentController = require('../controllers/assignment.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', assignmentController.listForTarget);
router.post('/', requireRole('ADMIN'), assignmentController.create);

module.exports = router;
