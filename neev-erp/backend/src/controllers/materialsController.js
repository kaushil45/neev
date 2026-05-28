// backend/src/controllers/materialsController.js
const { Material } = require('../models');

const getAll = async (req, res) => {
  try {
    const data = await Material.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const item = await Material.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Material not found.' });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, category, unit, unitWeight, hsnCode, gstRate, baseRate } = req.body;
    if (!name || !category || !unit) {
      return res.status(400).json({ success: false, message: 'name, category, unit are required.' });
    }
    const count = await Material.count();
    const id = `M${String(count + 1).padStart(3, '0')}`;
    const item = await Material.create({
      id, name, category, unit,
      unit_weight: unitWeight, hsn_code: hsnCode,
      gst_rate: gstRate || 18, base_rate: baseRate || 0,
    });
    res.status(201).json({ success: true, message: 'Material created.', data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const item = await Material.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Material not found.' });
    const { name, category, unit, unitWeight, hsnCode, gstRate, baseRate } = req.body;
    await item.update({ name, category, unit, unit_weight: unitWeight, hsn_code: hsnCode, gst_rate: gstRate, base_rate: baseRate });
    res.json({ success: true, message: 'Material updated.', data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const item = await Material.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Material not found.' });
    await item.destroy();
    res.json({ success: true, message: 'Material deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
