// backend/src/models/Vendor.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Vendor = sequelize.define('Vendor', {
  id: {
    type: DataTypes.STRING(10),
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  contact: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  phone: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  email: {
    type: DataTypes.STRING(150),
    allowNull: true,
    validate: { isEmail: true },
  },
  // JSON array: ["Cement","Steel"]
  materials: {
    type: DataTypes.JSON,
    defaultValue: [],
  },
  rating: {
    type: DataTypes.DECIMAL(3, 1),
    defaultValue: 0,
    validate: { min: 0, max: 5 },
  },
  gst: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  pan: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  bank_name: {
    type: DataTypes.STRING(100),
    allowNull: true,
  },
  bank_account: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  ifsc: {
    type: DataTypes.STRING(15),
    allowNull: true,
  },
  payment_terms: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('active', 'inactive'),
    defaultValue: 'active',
  },
}, {
  tableName: 'vendors',
});

module.exports = Vendor;
