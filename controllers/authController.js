// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../Models/userModel');
const AuthLogModel = require('../Models/authLogModel');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const JWT_EXPIRES_IN = '2h';

// Get client IP (for logging)
function getClientIp(req) {
  return (
    req.headers['x-forwarded-for'] ||
    req.connection.remoteAddress ||
    req.socket?.remoteAddress ||
    req.ip ||
    'unknown'
  );
}

// Create a JWT token from a user object
function createToken(user) {
  return jwt.sign(
    { userId: user.id, role: user.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );
}

// Set the token as a secure cookie
function setAuthCookie(res, token) {
  res.cookie('auth_token', token, {
    httpOnly: true,     // JS cannot access this cookie
    sameSite: 'Strict', // helps prevent CSRF
    secure: false,      // set to true in production with HTTPS
    maxAge: 2 * 60 * 60 * 1000 // 2 hours
  });
}

// POST /auth/signup
exports.signup = async (req, res) => {
  const ip = getClientIp(req);

  try {
    const { name, email, password, role } = req.body;

    // Basic input validation
    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!['coach', 'player', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Check if email already exists
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      // Log failed signup (email already used)
      await AuthLogModel.log({
        email,
        userId: existingUser.id,
        ip,
        status: 'failure',
        reason: 'email-already-registered'
      });

      return res.status(409).json({ message: 'Email already registered' });
    }

    // Hash the password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user in DB
    const newUser = await UserModel.createUser({
      name,
      email,
      passwordHash,
      role
    });

    // Create JWT token
    const token = createToken(newUser);

    // Set cookie
    setAuthCookie(res, token);

    // Log successful signup
    await AuthLogModel.log({
      email,
      userId: newUser.id,
      ip,
      status: 'success',
      reason: 'signup'
    });

    // Respond with user data (no password)
    res.status(201).json({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      token
    });
  } catch (err) {
    console.error('Signup error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  const ip = getClientIp(req);

  try {
    const { email, password } = req.body;

    // Basic input validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await UserModel.findByEmail(email);
    if (!user) {
      // Log failed login (user not found)
      await AuthLogModel.log({
        email,
        userId: null,
        ip,
        status: 'failure',
        reason: 'user-not-found'
      });

      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Compare password with hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      // Log failed login (wrong password)
      await AuthLogModel.log({
        email,
        userId: user.id,
        ip,
        status: 'failure',
        reason: 'invalid-password'
      });

      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = createToken(user);
    setAuthCookie(res, token);

    // Log successful login
    await AuthLogModel.log({
      email,
      userId: user.id,
      ip,
      status: 'success',
      reason: 'login'
    });

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

// POST /auth/logout
exports.logout = async (req, res) => {
  const ip = getClientIp(req);
  const user = req.user || {};

  // Clear the auth cookie
  res.cookie('auth_token', '', {
    httpOnly: true,
    sameSite: 'Strict',
    secure: false,
    expires: new Date(0)
  });

  // Log logout as success
  try {
    await AuthLogModel.log({
      email: user.email || null,
      userId: user.id || null,
      ip,
      status: 'success',
      reason: 'logout'
    });
  } catch (err) {
    console.error('Logout logging error:', err.message);
  }

  res.json({ message: 'Logged out successfully' });
};

// GET /auth/me  (requires auth middleware)
exports.getMe = (req, res) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authenticated' });
  }

  res.json({
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
};
