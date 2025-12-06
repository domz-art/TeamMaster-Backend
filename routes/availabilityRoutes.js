// routes/availabilityRoutes.js
const express = require('express');
const { body } = require('express-validator');
const { authRequired } = require('../middleware/authMiddleware');
const availabilityController = require('../controllers/availabilityController');

const router = express.Router();

// POST /events/:eventId/availability
// Player marks their availability: going / maybe / not_going
router.post(
  '/:eventId/availability',
  authRequired, // must be logged in
  [
    body('status')
      .isIn(['going', 'maybe', 'not_going'])
      .withMessage('Status must be going, maybe or not_going')
  ],
  availabilityController.markAvailability
);

module.exports = router;
