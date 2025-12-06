// models/authLogModel.js
const db = require('../db');

const AuthLogModel = {
  // Save an authentication log entry
  log({ email, userId, ip, status, reason }) {
    return new Promise((resolve, reject) => {
      const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);

      db.run(
        `
        INSERT INTO auth_logs (email, user_id, ip_address, status, reason, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        `,
        [email || null, userId || null, ip || null, status, reason || null, createdAt],
        function (err) {
          if (err) {
            return reject(err);
          }
          resolve(this.lastID);
        }
      );
    });
  }
};

module.exports = AuthLogModel;
