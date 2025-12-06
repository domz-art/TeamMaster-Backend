// routes/dashboardRoutes.js
const express = require('express');
const router = express.Router();

const { authRequired, requireRole } = require('../middleware/authMiddleware');
const dashboardController = require('../controllers/dashboardController');

// GET /dashboard
// Only logged-in coaches can access this
router.get(
  '/',
  authRequired,
  requireRole('coach'),
  dashboardController.getCoachDashboard
);

module.exports = router;
