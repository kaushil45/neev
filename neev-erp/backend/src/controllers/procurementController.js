// backend/src/controllers/procurementController.js
const { PurchaseOrder, IndentRequest, Site, Vendor, Material } = require('../models');

const includes = [
  { model: Site,     as: 'site',     attributes: ['id','name','location'] },
  { model: Vendor,   as: 'vendor',   attributes: ['id','name','email','contact'] },
  { model: Material, as: 'material', attributes: ['id','name','unit','gst_rate'] },
];

// ── PURCHASE ORDERS ──────────────────────────────────────────────
const getAllPOs = async (req, res) => {
  try {
    const data = await PurchaseOrder.findAll({ include: includes, order: [['date', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createPO = async (req, res) => {
  try {
    const { siteId, vendorId, materialId, qty, rate, status, deliveryDate, date, remarks } = req.body;
    if (!siteId || !vendorId || !materialId || !qty || !rate) {
      return res.status(400).json({ success: false, message: 'siteId, vendorId, materialId, qty, rate are required.' });
    }
    const count = await PurchaseOrder.count();
    const year = new Date().getFullYear();
    const id = `PO-${year}-${String(count + 1).padStart(3, '0')}`;
    const po = await PurchaseOrder.create({
      id, site_id: siteId, vendor_id: vendorId, material_id: materialId,
      qty, rate, status: status || 'draft',
      delivery_date: deliveryDate || null,
      date: date || new Date().toISOString().split('T')[0],
      remarks,
    });
    res.status(201).json({ success: true, message: 'Purchase Order created.', data: po });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updatePO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findByPk(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'PO not found.' });
    const { qty, rate, status, deliveryDate, remarks } = req.body;
    await po.update({ qty, rate, status, delivery_date: deliveryDate, remarks });
    res.json({ success: true, message: 'PO updated.', data: po });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Mark email as sent
const markEmailSent = async (req, res) => {
  try {
    const po = await PurchaseOrder.findByPk(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'PO not found.' });
    await po.update({ email_sent: true, email_date: new Date() });
    res.json({ success: true, message: 'Email marked as sent.', data: po });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deletePO = async (req, res) => {
  try {
    const po = await PurchaseOrder.findByPk(req.params.id);
    if (!po) return res.status(404).json({ success: false, message: 'PO not found.' });
    await po.destroy();
    res.json({ success: true, message: 'PO deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── INDENT REQUESTS ──────────────────────────────────────────────
const indentIncludes = [
  { model: Site,     as: 'site',     attributes: ['id','name'] },
  { model: Material, as: 'material', attributes: ['id','name','unit'] },
];

const getAllIndents = async (req, res) => {
  try {
    const data = await IndentRequest.findAll({ include: indentIncludes, order: [['date', 'DESC']] });
    res.json({ success: true, data });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createIndent = async (req, res) => {
  try {
    const { siteId, materialId, qty, urgency, requestedBy, remarks, date } = req.body;
    if (!siteId || !materialId || !qty || !requestedBy) {
      return res.status(400).json({ success: false, message: 'siteId, materialId, qty, requestedBy are required.' });
    }
    const count = await IndentRequest.count();
    const year = new Date().getFullYear();
    const id = `IR-${year}-${String(count + 1).padStart(3, '0')}`;
    const indent = await IndentRequest.create({
      id, site_id: siteId, material_id: materialId, qty,
      urgency: urgency || 'medium',
      requested_by: requestedBy,
      status: 'pending',
      remarks,
      date: date || new Date().toISOString().split('T')[0],
    });
    res.status(201).json({ success: true, message: 'Indent request created.', data: indent });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateIndent = async (req, res) => {
  try {
    const indent = await IndentRequest.findByPk(req.params.id);
    if (!indent) return res.status(404).json({ success: false, message: 'Indent not found.' });
    const { status, remarks } = req.body;
    await indent.update({ status, remarks });
    res.json({ success: true, message: 'Indent updated.', data: indent });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { getAllPOs, createPO, updatePO, markEmailSent, deletePO, getAllIndents, createIndent, updateIndent };
