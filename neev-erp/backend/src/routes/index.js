// backend/src/routes/index.js
const express = require('express');
const router  = express.Router();

const { verifyToken, requireRole, requirePermission } = require('../middleware/auth');

const authCtrl      = require('../controllers/authController');
const sitesCtrl     = require('../controllers/sitesController');
const materialsCtrl = require('../controllers/materialsController');
const vendorsCtrl   = require('../controllers/vendorsController');
const procCtrl      = require('../controllers/procurementController');
const invCtrl       = require('../controllers/inventoryController');
const usersCtrl     = require('../controllers/usersController');

// ── AUTH (public) ─────────────────────────────────────────────────
router.post('/auth/login',           authCtrl.login);
router.get( '/auth/me',              verifyToken, authCtrl.getMe);
router.post('/auth/change-password', verifyToken, authCtrl.changePassword);
// Register is protected – only Super Admin / Admin can create users
router.post('/auth/register',        verifyToken, requireRole(['Super Admin','Admin']), authCtrl.register);

// ── SITES ─────────────────────────────────────────────────────────
router.get(   '/sites',     verifyToken, requirePermission('sites','view'),   sitesCtrl.getAll);
router.get(   '/sites/:id', verifyToken, requirePermission('sites','view'),   sitesCtrl.getOne);
router.post(  '/sites',     verifyToken, requirePermission('sites','create'), sitesCtrl.create);
router.put(   '/sites/:id', verifyToken, requirePermission('sites','edit'),   sitesCtrl.update);
router.delete('/sites/:id', verifyToken, requirePermission('sites','delete'), sitesCtrl.remove);

// ── MATERIALS ─────────────────────────────────────────────────────
router.get(   '/materials',     verifyToken, requirePermission('materials','view'),   materialsCtrl.getAll);
router.get(   '/materials/:id', verifyToken, requirePermission('materials','view'),   materialsCtrl.getOne);
router.post(  '/materials',     verifyToken, requirePermission('materials','create'), materialsCtrl.create);
router.put(   '/materials/:id', verifyToken, requirePermission('materials','edit'),   materialsCtrl.update);
router.delete('/materials/:id', verifyToken, requirePermission('materials','delete'), materialsCtrl.remove);

// ── VENDORS ───────────────────────────────────────────────────────
router.get(   '/vendors',     verifyToken, requirePermission('vendors','view'),   vendorsCtrl.getAll);
router.get(   '/vendors/:id', verifyToken, requirePermission('vendors','view'),   vendorsCtrl.getOne);
router.post(  '/vendors',     verifyToken, requirePermission('vendors','create'), vendorsCtrl.create);
router.put(   '/vendors/:id', verifyToken, requirePermission('vendors','edit'),   vendorsCtrl.update);
router.delete('/vendors/:id', verifyToken, requirePermission('vendors','delete'), vendorsCtrl.remove);

// ── PURCHASE ORDERS ───────────────────────────────────────────────
router.get(   '/procurement/po',              verifyToken, requirePermission('procurement','view'),   procCtrl.getAllPOs);
router.post(  '/procurement/po',              verifyToken, requirePermission('procurement','create'), procCtrl.createPO);
router.put(   '/procurement/po/:id',          verifyToken, requirePermission('procurement','edit'),   procCtrl.updatePO);
router.patch( '/procurement/po/:id/email',    verifyToken, requirePermission('procurement','edit'),   procCtrl.markEmailSent);
router.delete('/procurement/po/:id',          verifyToken, requirePermission('procurement','edit'),   procCtrl.deletePO);

// ── INDENT REQUESTS ───────────────────────────────────────────────
router.get( '/procurement/indent',      verifyToken, requirePermission('procurement','view'),   procCtrl.getAllIndents);
router.post('/procurement/indent',      verifyToken, requirePermission('procurement','create'), procCtrl.createIndent);
router.put( '/procurement/indent/:id',  verifyToken, requirePermission('procurement','approve'),procCtrl.updateIndent);

// ── INVENTORY ─────────────────────────────────────────────────────
router.get(  '/inventory',          verifyToken, requirePermission('inventory','view'),   invCtrl.getAll);
router.get(  '/inventory/low-stock',verifyToken, requirePermission('inventory','view'),   invCtrl.getLowStock);
router.post( '/inventory/grn',      verifyToken, requirePermission('inventory','create'), invCtrl.addStock);
router.post( '/inventory/issue',    verifyToken, requirePermission('inventory','create'), invCtrl.issueStock);
router.post( '/inventory/transfer', verifyToken, requirePermission('inventory','edit'),   invCtrl.transferStock);

// ── USERS ─────────────────────────────────────────────────────────
router.get(   '/users',                   verifyToken, requirePermission('users','view'),   usersCtrl.getAll);
router.get(   '/users/:id',               verifyToken, requirePermission('users','view'),   usersCtrl.getOne);
router.put(   '/users/:id',               verifyToken, requirePermission('users','edit'),   usersCtrl.update);
router.patch( '/users/:id/permissions',   verifyToken, requirePermission('users','edit'),   usersCtrl.updatePermissions);
router.patch( '/users/:id/toggle-status', verifyToken, requirePermission('users','edit'),   usersCtrl.toggleStatus);
router.delete('/users/:id',               verifyToken, requirePermission('users','delete'), usersCtrl.remove);

module.exports = router;
