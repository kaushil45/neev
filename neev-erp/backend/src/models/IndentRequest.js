// backend/src/models/IndentRequest.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const IndentRequest = sequelize.define('IndentRequest', {
  id: {
    type: DataTypes.STRING(20),
    primaryKey: true,
  },
  site_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'sites', key: 'id' },
  },
  material_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'materials', key: 'id' },
  },
  qty: {
    type: DataTypes.DECIMAL(12, 3),
    allowNull: false,
  },
  urgency: {
    type: DataTypes.ENUM('low','medium','high','critical'),
    defaultValue: 'medium',
  },
  requested_by: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending','approved','converted','rejected'),
    defaultValue: 'pending',
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
}, {
  tableName: 'indent_requests',
});

module.exports = IndentRequest;
