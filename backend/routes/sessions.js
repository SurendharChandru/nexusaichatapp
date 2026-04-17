const express = require('express');
const router = express.Router();
const {
  getSessions,
  createSession,
  deleteSession,
  renameSession,
} = require('../controllers/sessionController');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, getSessions);
router.post('/', authenticateToken, createSession);
router.delete('/:id', authenticateToken, deleteSession);
router.patch('/:id', authenticateToken, renameSession);

module.exports = router;
