// backend/src/controllers/vendorsController.js
const { Vendor } = require('../models');

const getAll = async (req, res) => {
  try {
    const data = await Vendor.findAll({ order: [['name', 'ASC']] });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const item = await Vendor.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    res.json({ success: true, data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { name, contact, phone, email, materials, rating, gst, pan, bankName, bankAccount, ifsc, paymentTerms } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Vendor name is required.' });
    const count = await Vendor.count();
    const id = `V${String(count + 1).padStart(3, '0')}`;
    const item = await Vendor.create({
      id, name, contact, phone, email,
      materials: materials || [],
      rating: rating || 0,
      gst, pan,
      bank_name: bankName, bank_account: bankAccount, ifsc,
      payment_terms: paymentTerms,
      status: 'active',
    });
    res.status(201).json({ success: true, message: 'Vendor created.', data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const update = async (req, res) => {
  try {
    const item = await Vendor.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    const { name, contact, phone, email, materials, rating, gst, pan, bankName, bankAccount, ifsc, paymentTerms, status } = req.body;
    await item.update({ name, contact, phone, email, materials, rating, gst, pan, bank_name: bankName, bank_account: bankAccount, ifsc, payment_terms: paymentTerms, status });
    res.json({ success: true, message: 'Vendor updated.', data: item });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const remove = async (req, res) => {
  try {
    const item = await Vendor.findByPk(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Vendor not found.' });
    await item.destroy();
    res.json({ success: true, message: 'Vendor deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAll, getOne, create, update, remove };
