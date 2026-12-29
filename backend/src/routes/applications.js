const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/applicationController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

router.get('/', ...canRead, applicationController.getAll);
router.get('/:id', ...canRead, applicationController.getById);
router.post('/', ...canWrite, applicationController.create);
router.put('/:id', ...canWrite, applicationController.update);
router.delete('/:id', ...canDelete, applicationController.remove);

module.exports = router;
