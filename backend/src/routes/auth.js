const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');
const { requireRole } = require('../middleware/roles');

router.post('/register', authController.register);
router.post('/login', authController.login);

// Gerenciamento de papéis exclusivo de administradores.
router.get('/users', authMiddleware, requireRole('admin'), authController.listUsers);
router.put('/users/:id/role', authMiddleware, requireRole('admin'), authController.updateUserRole);

module.exports = router;
