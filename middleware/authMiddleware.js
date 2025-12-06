// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const UserModel = require('../Models/userModel');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

// This middleware makes sure the user is logged in
async function authRequired(req, res, next) {
  try {
    // Read token from cookie
    const token = req.cookies.auth_token;

    if (!token) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Load user from DB
    const user = await UserModel.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: 'Invalid user in token' });
    }

    // Attach user to request
    req.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    next();
  } catch (err) {
    console.error('authRequired error:', err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

// Optional: check for a specific role (coach, player, admin)
function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ message: 'Forbidden: wrong role' });
    }
    next();
  };
}

module.exports = {
  authRequired,
  requireRole
};
