const express = require('express');
const router = express.Router();
const candidateController = require('../controllers/candidateController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

// Dados pessoais de candidatos são restritos à equipe de recrutamento.
const canRead = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canWrite = [authMiddleware, requireRole('admin', 'gerente', 'funcionario')];
const canDelete = [authMiddleware, requireRole('admin', 'gerente')];

router.get('/', ...canRead, candidateController.getAll);
router.get('/:id', ...canRead, candidateController.getById);
router.post('/', ...canWrite, candidateController.create);
router.put('/:id', ...canWrite, candidateController.update);
router.delete('/:id', ...canDelete, candidateController.remove);

module.exports = router;
