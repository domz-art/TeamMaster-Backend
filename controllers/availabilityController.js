// controllers/availabilityController.js
const { validationResult } = require('express-validator');
const db = require('../db');
const AvailabilityModel = require('../Models/availabilityModel');

// POST /events/:eventId/availability
exports.markAvailability = async (req, res) => {
  // Read validation errors (we'll add validation in the route)
  const errors = validationResult(req);
  const eventId = parseInt(req.params.eventId, 10);
  const userId = req.user.id; // logged-in user from authMiddleware

  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { status } = req.body; // going / maybe / not_going

  try {
    // 1) Check that the event exists
    const event = await new Promise((resolve, reject) => {
      db.get('SELECT * FROM events WHERE id = ?', [eventId], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // 2) Check that the user belongs to the event's team
    const isMember = await new Promise((resolve, reject) => {
      db.get(
        `
        SELECT ut.*
        FROM user_teams ut
        WHERE ut.user_id = ? AND ut.team_id = ?
        `,
        [userId, event.team_id],
        (err, row) => {
          if (err) return reject(err);
          resolve(!!row); // true if row exists
        }
      );
    });

    if (!isMember) {
      return res.status(403).json({ message: 'You are not part of this team' });
    }

    // 3) Upsert availability (insert or update)
    const availability = await AvailabilityModel.upsertAvailability({
      eventId,
      userId,
      status
    });

    // 4) Respond with a clear JSON
    res.json({
      event_id: availability.event_id,
      player_id: availability.user_id,
      status: availability.status,
      updated_at: availability.updated_at
    });
  } catch (err) {
    console.error('Mark availability error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};
