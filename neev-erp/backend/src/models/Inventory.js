// backend/src/models/Inventory.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Inventory = sequelize.define('Inventory', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  material_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'materials', key: 'id' },
  },
  site_id: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: { model: 'sites', key: 'id' },
  },
  qty: {
    type: DataTypes.DECIMAL(12, 3),
    defaultValue: 0,
  },
  min_qty: {
    type: DataTypes.DECIMAL(12, 3),
    defaultValue: 0,
  },
  max_qty: {
    type: DataTypes.DECIMAL(12, 3),
    defaultValue: 0,
  },
  last_updated: {
    type: DataTypes.DATEONLY,
    defaultValue: DataTypes.NOW,
  },
}, {
  tableName: 'inventory',
  indexes: [
    { unique: true, fields: ['material_id', 'site_id'] },
  ],
});

module.exports = Inventory;
