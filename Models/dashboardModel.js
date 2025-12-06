// models/dashboardModel.js
const db = require('../db');

const DashboardModel = {
  // Get all teams where this user is a coach
  getCoachTeams(coachId) {
    return new Promise((resolve, reject) => {
      db.all(
        `
        SELECT t.*
        FROM teams t
        JOIN user_teams ut ON ut.team_id = t.id
        WHERE ut.user_id = ? AND ut.role_in_team = 'coach'
        `,
        [coachId],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });
  },

  // Get all upcoming events for a list of team IDs
  getUpcomingEventsForTeams(teamIds) {
    return new Promise((resolve, reject) => {
      if (!teamIds.length) return resolve([]);

      const placeholders = teamIds.map(() => '?').join(',');
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD

      db.all(
        `
        SELECT *
        FROM events
        WHERE team_id IN (${placeholders})
          AND date >= ?
        ORDER BY date, time
        `,
        [...teamIds, today],
        (err, rows) => {
          if (err) return reject(err);
          resolve(rows || []);
        }
      );
    });
  },

  // Count how many players are going / maybe / not_going for a given event
  getAvailabilitySummaryForEvent(eventId) {
    return new Promise((resolve, reject) => {
      db.all(
        `
        SELECT status, COUNT(*) AS count
        FROM availabilities
        WHERE event_id = ?
        GROUP BY status
        `,
        [eventId],
        (err, rows) => {
          if (err) return reject(err);

          const summary = { going: 0, maybe: 0, not_going: 0 };

          (rows || []).forEach((row) => {
            if (row.status === 'going') summary.going = row.count;
            if (row.status === 'maybe') summary.maybe = row.count;
            if (row.status === 'not_going') summary.not_going = row.count;
          });

          resolve(summary);
        }
      );
    });
  }
};

module.exports = DashboardModel;
