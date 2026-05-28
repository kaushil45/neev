// backend/src/server.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { sequelize } = require('./models');
const routes  = require('./routes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────
app.use('/api', routes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'OK', time: new Date() }));

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found.' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, message: 'Internal server error.' });
});

// ── Start ─────────────────────────────────────────────────────────
const start = async () => {
  try {
    // Test DB connection
    await sequelize.authenticate();
    console.log('✅ Database connected successfully.');

    // Sync all models (creates tables if they don't exist)
    // Use { force: true } ONLY in development to reset all tables
    await sequelize.sync({ alter: true });
    console.log('✅ Database synced (tables ready).');

    app.listen(PORT, () => {
      console.log(`🚀 Neev ERP Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
