// backend/src/controllers/sitesController.js
const { Site } = require('../models');

// GET /api/sites
const getAll = async (req, res) => {
  try {
    const sites = await Site.findAll({ order: [['created_at', 'DESC']] });
    res.json({ success: true, data: sites });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/sites/:id
const getOne = async (req, res) => {
  try {
    const site = await Site.findByPk(req.params.id);
    if (!site) return res.status(404).json({ success: false, message: 'Site not found.' });
    res.json({ success: true, data: site });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/sites
const create = async (req, res) => {
  try {
    const { name, location, manager, client, workOrder, description, status, budget, startDate, endDate } = req.body;
    if (!name || !location || !manager || !budget) {
      return res.status(400).json({ success: false, message: 'name, location, manager, budget are required.' });
    }
    const count = await Site.count();
    const id = `S${String(count + 1).padStart(3, '0')}`;
    const site = await Site.create({
      id, name, location, manager, client, work_order: workOrder,
      description, status: status || 'active', budget,
      start_date: startDate, end_date: endDate,
    });
    res.status(201).json({ success: true, message: 'Site created.', data: site });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /api/sites/:id
const update = async (req, res) => {
  try {
    const site = await Site.findByPk(req.params.id);
    if (!site) return res.status(404).json({ success: false, message: 'Site not found.' });
    const { name, location, manager, client, workOrder, description, status, budget, spent, progress, startDate, endDate } = req.body;
    await site.update({
      name, location, manager, client, work_order: workOrder,
      description, status, budget, spent, progress,
      start_date: startDate, end_date: endDate,
    });
    res.json({ success: true, message: 'Site updated.', data: site });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/sites/:id
const remove = async (req, res) => {
  try {
    const site = await Site.findByPk(req.params.id);
    if (!site) return res.status(404).json({ success: false, message: 'Site not found.' });
    await site.destroy();
    res.json({ success: true, message: 'Site deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
