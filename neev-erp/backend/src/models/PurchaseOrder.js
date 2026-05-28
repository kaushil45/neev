// backend/src/models/PurchaseOrder.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PurchaseOrder = sequelize.define('PurchaseOrder', {
  id: {
    type: DataTypes.STRING(20),
    primaryKey: true,
  },
  site_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'sites', key: 'id' },
  },
  vendor_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'vendors', key: 'id' },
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
  rate: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('draft','pending','approved','in-transit','delivered'),
    defaultValue: 'draft',
  },
  delivery_date: {
    type: DataTypes.DATEONLY,
    allowNull: true,
  },
  email_sent: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  email_date: {
    type: DataTypes.DATE,
    allowNull: true,
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  remarks: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'purchase_orders',
});

module.exports = PurchaseOrder;
