// routes/notificationRoutes.js
const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// POST /api/notifications/send (admin only)
router.post('/send', authMiddleware, roleMiddleware('admin'), notificationController.sendNotification);

// GET /api/notifications/ -> get notifications for logged-in user
router.get('/', authMiddleware, notificationController.getNotificationsForUser);

module.exports = router;
