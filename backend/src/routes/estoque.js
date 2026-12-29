const express = require('express');
const router = express.Router();
const { getAll, getById, create, update, remove, updateStock } = require('../controllers/estoqueController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente')];
const canDelete = [authMiddleware, requireRole('admin')];

router.get('/', ...canRead, getAll);
router.get('/:id', ...canRead, getById);
router.post('/', ...canWrite, create);
router.put('/:id', ...canWrite, update);
router.delete('/:id', ...canDelete, remove);
router.put('/:id/stock', ...canWrite, updateStock);

module.exports = router;
