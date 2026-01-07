const express = require('express');
const { chatController } = require('../controllers/chat.controller');
const authorize = require('../_middleware/authorize');

const router = express.Router();

router.post('/chat', authorize(), chatController);

module.exports = router;