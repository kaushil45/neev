// backend/src/controllers/inventoryController.js
const { Inventory, Material, Site } = require('../models');

const includes = [
  { model: Material, as: 'material', attributes: ['id','name','unit','category'] },
  { model: Site,     as: 'site',     attributes: ['id','name','location'] },
];

const getAll = async (req, res) => {
  try {
    const data = await Inventory.findAll({ include: includes, order: [['site_id','ASC'],['material_id','ASC']] });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Add stock (GRN)
const addStock = async (req, res) => {
  try {
    const { siteId, materialId, qty, minQty, maxQty } = req.body;
    if (!siteId || !materialId || !qty) {
      return res.status(400).json({ success: false, message: 'siteId, materialId, qty are required.' });
    }
    const [record, created] = await Inventory.findOrCreate({
      where: { site_id: siteId, material_id: materialId },
      defaults: { qty: 0, min_qty: minQty || 0, max_qty: maxQty || 9999, last_updated: new Date().toISOString().split('T')[0] },
    });
    const newQty = parseFloat(record.qty) + parseFloat(qty);
    await record.update({
      qty: newQty,
      min_qty: minQty !== undefined ? minQty : record.min_qty,
      max_qty: maxQty !== undefined ? maxQty : record.max_qty,
      last_updated: new Date().toISOString().split('T')[0],
    });
    res.json({ success: true, message: 'Stock received (GRN).', data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Issue stock
const issueStock = async (req, res) => {
  try {
    const { siteId, materialId, qty } = req.body;
    if (!siteId || !materialId || !qty) {
      return res.status(400).json({ success: false, message: 'siteId, materialId, qty are required.' });
    }
    const record = await Inventory.findOne({ where: { site_id: siteId, material_id: materialId } });
    if (!record) return res.status(404).json({ success: false, message: 'Inventory record not found.' });
    if (parseFloat(record.qty) < parseFloat(qty)) {
      return res.status(400).json({ success: false, message: 'Insufficient stock.' });
    }
    await record.update({ qty: parseFloat(record.qty) - parseFloat(qty), last_updated: new Date().toISOString().split('T')[0] });
    res.json({ success: true, message: 'Stock issued.', data: record });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Transfer between sites
const transferStock = async (req, res) => {
  try {
    const { fromSiteId, toSiteId, materialId, qty } = req.body;
    if (!fromSiteId || !toSiteId || !materialId || !qty) {
      return res.status(400).json({ success: false, message: 'fromSiteId, toSiteId, materialId, qty are required.' });
    }
    const fromRecord = await Inventory.findOne({ where: { site_id: fromSiteId, material_id: materialId } });
    if (!fromRecord || parseFloat(fromRecord.qty) < parseFloat(qty)) {
      return res.status(400).json({ success: false, message: 'Insufficient stock in source site.' });
    }
    await fromRecord.update({ qty: parseFloat(fromRecord.qty) - parseFloat(qty), last_updated: new Date().toISOString().split('T')[0] });

    const [toRecord] = await Inventory.findOrCreate({
      where: { site_id: toSiteId, material_id: materialId },
      defaults: { qty: 0, min_qty: 0, max_qty: 9999, last_updated: new Date().toISOString().split('T')[0] },
    });
    await toRecord.update({ qty: parseFloat(toRecord.qty) + parseFloat(qty), last_updated: new Date().toISOString().split('T')[0] });

    res.json({ success: true, message: 'Stock transferred successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Get low-stock alerts
const getLowStock = async (req, res) => {
  try {
    const all = await Inventory.findAll({ include: includes });
    const low = all.filter(i => parseFloat(i.qty) < parseFloat(i.min_qty));
    res.json({ success: true, data: low, count: low.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, addStock, issueStock, transferStock, getLowStock };
