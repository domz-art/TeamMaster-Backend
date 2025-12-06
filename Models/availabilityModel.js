// models/availabilityModel.js
const db = require('../db');

const AvailabilityModel = {
  // Insert or update a player's availability for an event
  upsertAvailability({ eventId, userId, status }) {
    return new Promise((resolve, reject) => {
      const updatedAt = new Date().toISOString().replace('T', ' ').slice(0, 19);

      db.run(
        `
        INSERT INTO availabilities (event_id, user_id, status, updated_at)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(event_id, user_id)
        DO UPDATE SET status = excluded.status, updated_at = excluded.updated_at
        `,
        [eventId, userId, status, updatedAt],
        function (err) {
          if (err) {
            return reject(err);
          }

          resolve({
            event_id: eventId,
            user_id: userId,
            status,
            updated_at: updatedAt
          });
        }
      );
    });
  }
};

module.exports = AvailabilityModel;
