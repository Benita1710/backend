// routes/passRoutes.js
const express = require('express');
const router = express.Router();
const passController = require('../controllers/passController');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/pass/buy (user only)
router.post('/buy', authMiddleware, passController.buyPass);

// GET /api/pass/status
router.get('/status', authMiddleware, passController.checkStatus);

module.exports = router;
