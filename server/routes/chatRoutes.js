const express = require('express');
const router = express.Router();
const {
  sendMessage,
  getChatHistory,
  getChatById,
  renameChat,
  deleteChat,
  clearAllHistory,
  getDashboardMetrics,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const { chatLimiter } = require('../middleware/rateLimiter');

// All chat routes are protected
router.use(protect);

// Send message (interacts with Gemini, throttled by chatLimiter)
router.post('/', chatLimiter, sendMessage);

// Conversations metadata & history (Must place static paths BEFORE dynamic :id path)
router.get('/history', getChatHistory);
router.delete('/history', clearAllHistory);

// Dashboard metrics
router.get('/dashboard', getDashboardMetrics);

// Individual chat operations
router.get('/:id', getChatById);
router.put('/:id', renameChat);
router.delete('/:id', deleteChat);

module.exports = router;
