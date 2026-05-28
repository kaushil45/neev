// backend/src/models/Material.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Material = sequelize.define('Material', {
  id: {
    type: DataTypes.STRING(10),
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },
  category: {
    type: DataTypes.ENUM(
      'Cement','Steel','Aggregates','Blocks','Bricks',
      'Concrete','Shuttering','Plumbing','Electrical',
      'Paint','Waterproofing','Hardware'
    ),
    allowNull: false,
  },
  unit: {
    type: DataTypes.ENUM(
      'Bags','Tonnes','CFT','Cum','Pieces','Sheets',
      'Metres','Kg','Litres','Nos','Sqm','Rmt'
    ),
    allowNull: false,
  },
  unit_weight: {
    type: DataTypes.STRING(30),
    allowNull: true,
  },
  hsn_code: {
    type: DataTypes.STRING(20),
    allowNull: true,
  },
  gst_rate: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 18,
  },
  base_rate: {
    type: DataTypes.DECIMAL(12, 2),
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'materials',
});

module.exports = Material;
