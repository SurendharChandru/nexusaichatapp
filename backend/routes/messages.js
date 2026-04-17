const express = require('express');
const router = express.Router();
const { getMessages, sendMessage } = require('../controllers/messageController');
const { authenticateToken } = require('../middleware/auth');

router.get('/:sessionId', authenticateToken, getMessages);
router.post('/', authenticateToken, sendMessage);

module.exports = router;
