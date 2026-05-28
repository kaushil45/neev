// backend/src/middleware/auth.js
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// ── verifyToken ─────────────────────────────────────────────────
// Reads JWT from Authorization header, validates, attaches user to req
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'No token provided. Please login.' });
    }

    const token = authHeader.split(' ')[1];

    // Verify signature + expiry
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
      }
      return res.status(401).json({ success: false, message: 'Invalid token.' });
    }

    // Load user from DB (ensures user still exists and is active)
    const user = await User.findByPk(decoded.id);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User not found.' });
    }
    if (user.status === 'inactive') {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });
    }

    req.user = user.toSafeObject();
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ success: false, message: 'Server error during authentication.' });
  }
};

// ── requireRole ─────────────────────────────────────────────────
// Usage: requireRole(['Super Admin', 'Admin'])
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
      });
    }
    next();
  };
};

// ── requirePermission ────────────────────────────────────────────
// Usage: requirePermission('procurement', 'approve')
const requirePermission = (module, right) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated.' });
    }
    const perms = req.user.permissions || {};
    const modulePerms = perms[module] || [];
    if (!modulePerms.includes(right)) {
      return res.status(403).json({
        success: false,
        message: `You do not have '${right}' permission on module '${module}'.`,
      });
    }
    next();
  };
};

module.exports = { verifyToken, requireRole, requirePermission };
