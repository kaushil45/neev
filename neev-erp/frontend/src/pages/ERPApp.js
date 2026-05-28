// frontend/src/pages/ERPApp.js
// Main ERP shell — loads all data from backend, passes to your existing views

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  sitesAPI, materialsAPI, vendorsAPI,
  procurementAPI, inventoryAPI, usersAPI,
} from '../services/api';

// Import your existing view components (we connect them to the real API)
import NeevERP from '../components/NeevERPViews';

export default function ERPApp() {
  const { user, logout } = useAuth();

  // ── State ────────────────────────────────────────────────────────
  const [sites,     setSites]     = useState([]);
  const [materials, setMaterials] = useState([]);
  const [vendors,   setVendors]   = useState([]);
  const [inventory, setInventory] = useState([]);
  const [orders,    setOrders]    = useState([]);
  const [indents,   setIndents]   = useState([]);
  const [users,     setUsers]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState('');

  // ── Load all data ────────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [s, m, v, inv, po, ir, u] = await Promise.all([
        sitesAPI.getAll(),
        materialsAPI.getAll(),
        vendorsAPI.getAll(),
        inventoryAPI.getAll(),
        procurementAPI.getAllPOs(),
        procurementAPI.getAllIndents(),
        usersAPI.getAll(),
      ]);
      setSites(s.data.data     || []);
      setMaterials(m.data.data || []);
      setVendors(v.data.data   || []);
      setInventory(inv.data.data || []);
      setOrders(po.data.data   || []);
      setIndents(ir.data.data  || []);
      setUsers(u.data.data     || []);
    } catch (err) {
      setError('Failed to load data: ' + (err.response?.data?.message || err.message));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  if (loading) {
    return (
      <div style={{ minHeight:'100vh', background:'#0b0c10', display:'flex', alignItems:'center', justifyContent:'center', color:'#d97706', fontSize:18, fontFamily:'DM Sans, sans-serif' }}>
        Loading Neev ERP...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ minHeight:'100vh', background:'#0b0c10', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:16, fontFamily:'DM Sans, sans-serif' }}>
        <div style={{ color:'#f87171', fontSize:16 }}>{error}</div>
        <button onClick={loadAll} style={{ background:'#d97706', color:'#fff', border:'none', borderRadius:8, padding:'10px 24px', cursor:'pointer', fontWeight:600 }}>Retry</button>
      </div>
    );
  }

  // Pass API functions alongside state so views can persist changes
  const apiHandlers = {
    // Sites
    createSite:  async (data) => { const r = await sitesAPI.create(data);     await loadAll(); return r; },
    updateSite:  async (id, data) => { const r = await sitesAPI.update(id, data); await loadAll(); return r; },
    deleteSite:  async (id) => { const r = await sitesAPI.remove(id); await loadAll(); return r; },
    // Materials
    createMaterial: async (data) => { const r = await materialsAPI.create(data);     await loadAll(); return r; },
    updateMaterial: async (id, data) => { const r = await materialsAPI.update(id, data); await loadAll(); return r; },
    deleteMaterial: async (id) => { const r = await materialsAPI.remove(id); await loadAll(); return r; },
    // Vendors
    createVendor: async (data) => { const r = await vendorsAPI.create(data);     await loadAll(); return r; },
    updateVendor: async (id, data) => { const r = await vendorsAPI.update(id, data); await loadAll(); return r; },
    deleteVendor: async (id) => { const r = await vendorsAPI.remove(id); await loadAll(); return r; },
    // POs
    createPO:  async (data) => { const r = await procurementAPI.createPO(data);     await loadAll(); return r; },
    updatePO:  async (id, data) => { const r = await procurementAPI.updatePO(id, data); await loadAll(); return r; },
    deletePO:  async (id) => { const r = await procurementAPI.deletePO(id); await loadAll(); return r; },
    markEmail: async (id) => { const r = await procurementAPI.markEmail(id); await loadAll(); return r; },
    // Indents
    createIndent: async (data) => { const r = await procurementAPI.createIndent(data);     await loadAll(); return r; },
    updateIndent: async (id, data) => { const r = await procurementAPI.updateIndent(id, data); await loadAll(); return r; },
    // Inventory
    grnStock:      async (data) => { const r = await inventoryAPI.grn(data);      await loadAll(); return r; },
    issueStock:    async (data) => { const r = await inventoryAPI.issue(data);    await loadAll(); return r; },
    transferStock: async (data) => { const r = await inventoryAPI.transfer(data); await loadAll(); return r; },
    // Users
    updateUser:       async (id, data) => { const r = await usersAPI.update(id, data);            await loadAll(); return r; },
    updatePerms:      async (id, data) => { const r = await usersAPI.updatePermissions(id, data); await loadAll(); return r; },
    toggleUserStatus: async (id) => { const r = await usersAPI.toggleStatus(id); await loadAll(); return r; },
    deleteUser:       async (id) => { const r = await usersAPI.remove(id); await loadAll(); return r; },
  };

  return (
    <NeevERP
      currentUser={user}
      onLogout={logout}
      sites={sites}       setSites={setSites}
      materials={materials} setMaterials={setMaterials}
      vendors={vendors}   setVendors={setVendors}
      inventory={inventory} setInventory={setInventory}
      orders={orders}     setOrders={setOrders}
      indents={indents}   setIndents={setIndents}
      users={users}       setUsers={setUsers}
      api={apiHandlers}
      onRefresh={loadAll}
    />
  );
}
