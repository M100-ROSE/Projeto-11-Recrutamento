const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario', 'cliente')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente')];
const canDelete = [authMiddleware, requireRole('admin')];

router.get('/', ...canRead, jobController.getAll);
router.get('/:id', ...canRead, jobController.getById);
router.post('/', ...canWrite, jobController.create);
router.put('/:id', ...canWrite, jobController.update);
router.delete('/:id', ...canDelete, jobController.remove);

module.exports = router;
