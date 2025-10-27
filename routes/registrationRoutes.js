// routes/registrationRoutes.js
const express = require('express');
const router = express.Router();
const registrationController = require('../controllers/registrationController');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/registration/solo
router.post('/solo', authMiddleware, registrationController.registerSolo);

// POST /api/registration/team
router.post('/team', authMiddleware, registrationController.registerTeam);

// GET /api/registration/my-events
router.get('/my-events', authMiddleware, registrationController.getMyEvents);

module.exports = router;
