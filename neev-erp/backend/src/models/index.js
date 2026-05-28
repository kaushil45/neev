// backend/src/models/index.js
// Central file that loads all models and sets up relationships

const sequelize = require('../config/database');
const User          = require('./User');
const Site          = require('./Site');
const Material      = require('./Material');
const Vendor        = require('./Vendor');
const PurchaseOrder = require('./PurchaseOrder');
const Inventory     = require('./Inventory');
const IndentRequest = require('./IndentRequest');

// ─── Associations ────────────────────────────────────────────────
// PurchaseOrder belongs to Site, Vendor, Material
PurchaseOrder.belongsTo(Site,     { foreignKey: 'site_id',     as: 'site'     });
PurchaseOrder.belongsTo(Vendor,   { foreignKey: 'vendor_id',   as: 'vendor'   });
PurchaseOrder.belongsTo(Material, { foreignKey: 'material_id', as: 'material' });

// IndentRequest belongs to Site, Material
IndentRequest.belongsTo(Site,     { foreignKey: 'site_id',     as: 'site'     });
IndentRequest.belongsTo(Material, { foreignKey: 'material_id', as: 'material' });

// Inventory belongs to Site, Material
Inventory.belongsTo(Site,     { foreignKey: 'site_id',     as: 'site'     });
Inventory.belongsTo(Material, { foreignKey: 'material_id', as: 'material' });

// Site has many PurchaseOrders, IndentRequests, Inventories
Site.hasMany(PurchaseOrder, { foreignKey: 'site_id' });
Site.hasMany(IndentRequest, { foreignKey: 'site_id' });
Site.hasMany(Inventory,     { foreignKey: 'site_id' });

// Material has many PurchaseOrders, IndentRequests, Inventories
Material.hasMany(PurchaseOrder, { foreignKey: 'material_id' });
Material.hasMany(IndentRequest, { foreignKey: 'material_id' });
Material.hasMany(Inventory,     { foreignKey: 'material_id' });

// Vendor has many PurchaseOrders
Vendor.hasMany(PurchaseOrder, { foreignKey: 'vendor_id' });

// ─────────────────────────────────────────────────────────────────

module.exports = {
  sequelize,
  User,
  Site,
  Material,
  Vendor,
  PurchaseOrder,
  Inventory,
  IndentRequest,
};
