const express = require('express');
const router = express.Router();
const jobController = require('../controllers/jobController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', jobController.getAll);
router.get('/:id', jobController.getById);
router.post('/', jobController.create);
router.put('/:id', jobController.update);
router.delete('/:id', jobController.remove);

module.exports = router;
