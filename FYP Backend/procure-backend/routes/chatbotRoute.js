const express = require('express');
const router = express.Router();
const { auth } = require('../src/middleware/auth');
const { sendMessage, clearHistory } = require('../src/controllers/chatbotController');

// All chatbot routes require authentication
router.use(auth);

// Send message to AI chatbot
router.post('/message', sendMessage);

// Clear conversation history
router.delete('/history', clearHistory);

module.exports = router;
