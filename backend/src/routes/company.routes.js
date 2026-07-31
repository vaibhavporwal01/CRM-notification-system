const express = require('express');
const companyController = require('../controllers/company.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

const router = express.Router();

router.use(authenticate);

router.get('/', companyController.list);
router.get('/:id', companyController.getOne);
router.post('/', requireRole('ADMIN'), companyController.create);
router.put('/:id', requireRole('ADMIN'), companyController.update);
router.delete('/:id', requireRole('ADMIN'), companyController.remove);

module.exports = router;
