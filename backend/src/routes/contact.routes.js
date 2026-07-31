const express = require('express');
const contactController = require('../controllers/contact.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', contactController.list);
router.get('/:id', contactController.getOne);
router.post('/', requireRole('ADMIN'), contactController.create);
router.put('/:id', requireRole('ADMIN'), contactController.update);
router.delete('/:id', requireRole('ADMIN'), contactController.remove);

module.exports = router;
