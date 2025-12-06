// models/userModel.js
const db = require('../db');

const UserModel = {
  // Find user by email (for login)
  findByEmail(email) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE email = ?', [email], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },

  // Find user by ID (for token validation)
  findById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
        if (err) return reject(err);
        resolve(row);
      });
    });
  },

  // Create a new user (signup)
  createUser({ name, email, passwordHash, role }) {
    return new Promise((resolve, reject) => {
      const createdAt = new Date().toISOString().replace('T', ' ').slice(0, 19);

      db.run(
        `INSERT INTO users (name, email, password, role, created_at)
        VALUES (?, ?, ?, ?, ?)`,
        [name, email, passwordHash, role, createdAt],
        function (err) {
          if (err) return reject(err);

          resolve({
            id: this.lastID,
            name,
            email,
            role,
            created_at: createdAt
          });
        }
      );
    });
  }
};

module.exports = UserModel;
