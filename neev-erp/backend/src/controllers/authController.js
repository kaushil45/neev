// backend/src/controllers/authController.js
const jwt = require('jsonwebtoken');
const { User } = require('../models');

// Helper to generate JWT
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Role default permissions (matches your ERP frontend)
const ROLE_DEFAULTS = {
  "Super Admin": { dashboard:["view"], sites:["view","create","edit","delete"], materials:["view","create","edit","delete"], vendors:["view","create","edit","delete"], procurement:["view","create","edit","approve"], inventory:["view","create","edit"], reports:["view"], users:["view","create","edit","delete"] },
  "Admin": { dashboard:["view"], sites:["view","create","edit"], materials:["view","create","edit","delete"], vendors:["view","create","edit"], procurement:["view","create","edit","approve"], inventory:["view","create","edit"], reports:["view"], users:["view"] },
  "Purchase Manager": { dashboard:["view"], sites:["view"], materials:["view","create","edit"], vendors:["view","create","edit"], procurement:["view","create","edit","approve"], inventory:["view"], reports:["view"], users:[] },
  "Site Manager": { dashboard:["view"], sites:["view","edit"], materials:["view"], vendors:["view"], procurement:["view","create"], inventory:["view","create","edit"], reports:["view"], users:[] },
  "Store Keeper": { dashboard:["view"], sites:[], materials:["view"], vendors:[], procurement:["view"], inventory:["view","create"], reports:[], users:[] },
  "Viewer": { dashboard:["view"], sites:["view"], materials:["view"], vendors:["view"], procurement:["view"], inventory:["view"], reports:["view"], users:[] },
};

// ── POST /api/auth/login ─────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    // Find user
    const user = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    // Check active
    if (user.status === 'inactive') {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });
    }

    // Update last login
    await user.update({ last_login: new Date() });

    // Generate token
    const token = generateToken(user.id);

    res.json({
      success: true,
      message: 'Login successful.',
      token,
      user: user.toSafeObject(),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// ── POST /api/auth/register (Admin/Super Admin only) ─────────────
const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, assignedSites } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ success: false, message: 'Name, email, password, and role are required.' });
    }

    // Check duplicate email
    const existing = await User.findOne({ where: { email: email.toLowerCase().trim() } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    // Generate ID (U001, U002, ...)
    const count = await User.count();
    const id = `U${String(count + 1).padStart(3, '0')}`;

    const user = await User.create({
      id,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      phone: phone || null,
      role,
      permissions: ROLE_DEFAULTS[role] || {},
      assigned_sites: assignedSites || ['all'],
      status: 'active',
    });

    res.status(201).json({
      success: true,
      message: 'User created successfully.',
      user: user.toSafeObject(),
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// ── GET /api/auth/me ─────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    res.json({ success: true, user: user.toSafeObject() });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ── POST /api/auth/change-password ───────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    await user.update({ password: newPassword });
    res.json({ success: true, message: 'Password changed successfully.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { login, register, getMe, changePassword };
