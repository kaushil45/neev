// backend/src/config/seed.js
// Run this ONCE to populate sample data: node src/config/seed.js
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Site, Material, Vendor, Inventory, PurchaseOrder, IndentRequest } = require('../models');

const ROLE_DEFAULTS = {
  "Super Admin": { dashboard:["view"], sites:["view","create","edit","delete"], materials:["view","create","edit","delete"], vendors:["view","create","edit","delete"], procurement:["view","create","edit","approve"], inventory:["view","create","edit"], reports:["view"], users:["view","create","edit","delete"] },
  "Admin": { dashboard:["view"], sites:["view","create","edit"], materials:["view","create","edit","delete"], vendors:["view","create","edit"], procurement:["view","create","edit","approve"], inventory:["view","create","edit"], reports:["view"], users:["view"] },
  "Purchase Manager": { dashboard:["view"], sites:["view"], materials:["view","create","edit"], vendors:["view","create","edit"], procurement:["view","create","edit","approve"], inventory:["view"], reports:["view"], users:[] },
  "Site Manager": { dashboard:["view"], sites:["view","edit"], materials:["view"], vendors:["view"], procurement:["view","create"], inventory:["view","create","edit"], reports:["view"], users:[] },
  "Store Keeper": { dashboard:["view"], sites:[], materials:["view"], vendors:[], procurement:["view"], inventory:["view","create"], reports:[], users:[] },
  "Viewer": { dashboard:["view"], sites:["view"], materials:["view"], vendors:["view"], procurement:["view"], inventory:["view"], reports:["view"], users:[] },
};

async function seed() {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });  // CAUTION: drops all tables and recreates
  console.log('Tables created.');

  // Users
  const password = await bcrypt.hash('neev123', 12);
  await User.bulkCreate([
    { id:'U001', name:'Rajesh Kumar',  email:'rajesh@neev.co.in', password, phone:'9898001001', role:'Super Admin',    permissions: ROLE_DEFAULTS['Super Admin'],    assigned_sites:['all'],           status:'active' },
    { id:'U002', name:'Ramesh Patel',  email:'ramesh@neev.co.in', password, phone:'9898001002', role:'Site Manager',   permissions: ROLE_DEFAULTS['Site Manager'],   assigned_sites:['S001'],          status:'active' },
    { id:'U003', name:'Priya Sharma',  email:'priya@neev.co.in',  password, phone:'9898001004', role:'Purchase Manager', permissions: ROLE_DEFAULTS['Purchase Manager'], assigned_sites:['all'],       status:'active' },
    { id:'U004', name:'Manoj Desai',   email:'manoj@neev.co.in',  password, phone:'9898001006', role:'Store Keeper',   permissions: ROLE_DEFAULTS['Store Keeper'],   assigned_sites:['S001','S002'],   status:'active' },
    { id:'U005', name:'Anita Joshi',   email:'anita@neev.co.in',  password, phone:'9898001007', role:'Viewer',         permissions: ROLE_DEFAULTS['Viewer'],         assigned_sites:['all'],           status:'inactive' },
  ], { individualHooks: false }); // skip hashing hook since already hashed
  console.log('Users seeded. Default password: neev123');

  // Sites
  await Site.bulkCreate([
    { id:'S001', name:'NH-48 Highway Bridge',    location:'Rajkot, Gujarat',    manager:'Ramesh Patel',  status:'active',    budget:45000000, spent:28500000, progress:63,  start_date:'2025-08-15', end_date:'2027-02-28', client:'NHAI',             work_order:'WO/NHAI/2025/1042', description:'6-lane highway bridge over Aji River' },
    { id:'S002', name:'Govt. Hospital Wing-B',   location:'Ahmedabad, Gujarat', manager:'Suresh Mehta',  status:'active',    budget:32000000, spent:18700000, progress:45,  start_date:'2025-11-01', end_date:'2027-06-30', client:'Gujarat Health Dept.', work_order:'WO/GHD/2025/0876', description:'120-bed hospital wing with ICU and OT' },
    { id:'S003', name:'District Court Complex',  location:'Junagadh, Gujarat',  manager:'Kiran Shah',    status:'active',    budget:28000000, spent:24100000, progress:82,  start_date:'2025-03-10', end_date:'2026-09-30', client:'PWD Gujarat',      work_order:'WO/PWD/2025/0543', description:'District court with 8 courtrooms' },
    { id:'S004', name:'Smart City Road Phase-II',location:'Morbi, Gujarat',     manager:'Amit Joshi',    status:'on-hold',   budget:55000000, spent:12000000, progress:22,  start_date:'2025-12-01', end_date:'2027-12-31', client:'Smart City Mission',work_order:'WO/SCM/2025/1205', description:'12km smart road with drainage and lighting' },
    { id:'S005', name:'PWD Office Renovation',   location:'Bhavnagar, Gujarat', manager:'Divya Rana',    status:'completed', budget:8000000,  spent:7600000,  progress:100, start_date:'2025-06-01', end_date:'2026-01-31', client:'PWD Gujarat',      work_order:'WO/PWD/2025/0321', description:'Renovation of district PWD office' },
  ]);
  console.log('Sites seeded.');

  // Materials
  await Material.bulkCreate([
    { id:'M001', name:'OPC Cement 53 Grade',     category:'Cement',     unit:'Bags',    unit_weight:'50kg',   hsn_code:'2523', gst_rate:28, base_rate:380 },
    { id:'M002', name:'TMT Steel Bar 12mm',      category:'Steel',      unit:'Tonnes',  unit_weight:'1T',     hsn_code:'7214', gst_rate:18, base_rate:62000 },
    { id:'M003', name:'River Sand (Fine)',        category:'Aggregates', unit:'CFT',     unit_weight:'-',      hsn_code:'2505', gst_rate:5,  base_rate:45 },
    { id:'M004', name:'Coarse Aggregate 20mm',   category:'Aggregates', unit:'CFT',     unit_weight:'-',      hsn_code:'2517', gst_rate:5,  base_rate:38 },
    { id:'M005', name:'AAC Blocks 600x200x150',  category:'Blocks',     unit:'Pieces',  unit_weight:'7.5kg',  hsn_code:'6810', gst_rate:12, base_rate:52 },
    { id:'M006', name:'M-Sand (Manufactured)',   category:'Aggregates', unit:'CFT',     unit_weight:'-',      hsn_code:'2505', gst_rate:5,  base_rate:42 },
    { id:'M007', name:'Fly Ash Bricks',          category:'Bricks',     unit:'Pieces',  unit_weight:'3kg',    hsn_code:'6815', gst_rate:5,  base_rate:7.5 },
    { id:'M008', name:'RMC M30 Grade',           category:'Concrete',   unit:'Cum',     unit_weight:'-',      hsn_code:'3824', gst_rate:18, base_rate:5200 },
    { id:'M009', name:'Plywood 18mm BWR',        category:'Shuttering', unit:'Sheets',  unit_weight:'32kg',   hsn_code:'4412', gst_rate:18, base_rate:1850 },
    { id:'M010', name:'MS Pipes 50mm',           category:'Plumbing',   unit:'Metres',  unit_weight:'3.5kg/m',hsn_code:'7306', gst_rate:18, base_rate:320 },
  ]);
  console.log('Materials seeded.');

  // Vendors
  await Vendor.bulkCreate([
    { id:'V001', name:'Gujarat Cement Works',    contact:'Haresh Bhai',  phone:'9876543210', email:'haresh@gcw.co.in',     materials:['Cement'],             rating:4.5, gst:'24AABCG1234A1Z5', pan:'AABCG1234A', bank_name:'SBI Rajkot',      bank_account:'38291047562', ifsc:'SBIN0001234',  payment_terms:'30 days',          status:'active' },
    { id:'V002', name:'Saurashtra Steel Ltd',    contact:'Jayesh Patel', phone:'9876543211', email:'jayesh@ssl.co.in',     materials:['Steel'],              rating:4.2, gst:'24AABCS5678B1Z3', pan:'AABCS5678B', bank_name:'BOB Ahmedabad',   bank_account:'91847201635', ifsc:'BARB0AHMEDX',  payment_terms:'15 days',          status:'active' },
    { id:'V003', name:'Rajkot Aggregates Co.',   contact:'Manish Shah',  phone:'9876543212', email:'manish@rac.co.in',     materials:['Aggregates'],         rating:3.8, gst:'24AABCR9012C1Z1', pan:'AABCR9012C', bank_name:'HDFC Rajkot',     bank_account:'50100284736', ifsc:'HDFC0001982',  payment_terms:'7 days',           status:'active' },
    { id:'V004', name:'Shree Buildcon Supply',   contact:'Nitin Mehta',  phone:'9876543213', email:'nitin@sbs.co.in',      materials:['Blocks','Bricks'],    rating:4.0, gst:'24AABCS3456D1Z9', pan:'AABCS3456D', bank_name:'ICICI Morbi',     bank_account:'234501876543',ifsc:'ICIC0000567',  payment_terms:'21 days',          status:'active' },
    { id:'V005', name:'RMC India Rajkot',        contact:'Deepak Joshi', phone:'9876543214', email:'deepak@rmcindia.co.in',materials:['Concrete'],           rating:4.7, gst:'24AABCR7890E1Z7', pan:'AABCR7890E', bank_name:'Axis Bank',       bank_account:'916020048765', ifsc:'UTIB0000432',  payment_terms:'Cash on Delivery', status:'active' },
    { id:'V006', name:'National Plywood Mart',   contact:'Sanjay Rana',  phone:'9876543215', email:'sanjay@npm.co.in',     materials:['Shuttering'],         rating:3.9, gst:'24AABCN2345F1Z5', pan:'AABCN2345F', bank_name:'PNB Bhavnagar',   bank_account:'6584019237',  ifsc:'PUNB0065800',  payment_terms:'15 days',          status:'active' },
  ]);
  console.log('Vendors seeded.');

  // Inventory
  await Inventory.bulkCreate([
    { material_id:'M001', site_id:'S001', qty:850,  min_qty:200,  max_qty:2000,  last_updated:'2026-05-12' },
    { material_id:'M001', site_id:'S002', qty:120,  min_qty:200,  max_qty:1500,  last_updated:'2026-05-13' },
    { material_id:'M002', site_id:'S001', qty:18,   min_qty:10,   max_qty:50,    last_updated:'2026-05-13' },
    { material_id:'M002', site_id:'S002', qty:5,    min_qty:8,    max_qty:40,    last_updated:'2026-05-12' },
    { material_id:'M003', site_id:'S001', qty:2500, min_qty:500,  max_qty:5000,  last_updated:'2026-05-13' },
    { material_id:'M005', site_id:'S002', qty:3200, min_qty:1000, max_qty:8000,  last_updated:'2026-05-11' },
    { material_id:'M007', site_id:'S003', qty:8500, min_qty:2000, max_qty:15000, last_updated:'2026-05-13' },
    { material_id:'M008', site_id:'S001', qty:45,   min_qty:20,   max_qty:100,   last_updated:'2026-05-13' },
    { material_id:'M009', site_id:'S002', qty:35,   min_qty:50,   max_qty:200,   last_updated:'2026-05-10' },
  ]);
  console.log('Inventory seeded.');

  // Purchase Orders
  await PurchaseOrder.bulkCreate([
    { id:'PO-2026-001', date:'2026-05-01', site_id:'S001', vendor_id:'V001', material_id:'M001', qty:500, rate:380,   status:'delivered', delivery_date:'2026-05-05', email_sent:true,  email_date:'2026-05-01' },
    { id:'PO-2026-002', date:'2026-05-03', site_id:'S002', vendor_id:'V002', material_id:'M002', qty:15,  rate:62000, status:'in-transit', delivery_date:'2026-05-14', email_sent:true,  email_date:'2026-05-04' },
    { id:'PO-2026-003', date:'2026-05-05', site_id:'S001', vendor_id:'V003', material_id:'M003', qty:2000,rate:45,    status:'delivered', delivery_date:'2026-05-08', email_sent:true,  email_date:'2026-05-05' },
    { id:'PO-2026-004', date:'2026-05-07', site_id:'S003', vendor_id:'V004', material_id:'M007', qty:5000,rate:7.5,   status:'approved',  delivery_date:'2026-05-16', email_sent:false },
    { id:'PO-2026-005', date:'2026-05-08', site_id:'S002', vendor_id:'V006', material_id:'M009', qty:100, rate:1850,  status:'pending',   delivery_date:null,         email_sent:false },
    { id:'PO-2026-006', date:'2026-05-10', site_id:'S001', vendor_id:'V005', material_id:'M008', qty:30,  rate:5200,  status:'approved',  delivery_date:'2026-05-15', email_sent:false },
    { id:'PO-2026-007', date:'2026-05-11', site_id:'S002', vendor_id:'V001', material_id:'M001', qty:300, rate:375,   status:'pending',   delivery_date:null,         email_sent:false },
    { id:'PO-2026-008', date:'2026-05-12', site_id:'S001', vendor_id:'V002', material_id:'M002', qty:20,  rate:61500, status:'draft',     delivery_date:null,         email_sent:false },
  ]);
  console.log('Purchase Orders seeded.');

  // Indent Requests
  await IndentRequest.bulkCreate([
    { id:'IR-2026-001', date:'2026-05-10', site_id:'S001', material_id:'M002', qty:20,  urgency:'high',     requested_by:'Ramesh Patel',  status:'approved',  remarks:'Slab casting Phase-3' },
    { id:'IR-2026-002', date:'2026-05-11', site_id:'S002', material_id:'M001', qty:300, urgency:'medium',   requested_by:'Suresh Mehta',  status:'pending',   remarks:'Column work Wing-B' },
    { id:'IR-2026-003', date:'2026-05-12', site_id:'S002', material_id:'M009', qty:100, urgency:'high',     requested_by:'Suresh Mehta',  status:'converted', remarks:'Shuttering for 2nd floor' },
    { id:'IR-2026-004', date:'2026-05-13', site_id:'S001', material_id:'M008', qty:30,  urgency:'critical', requested_by:'Ramesh Patel',  status:'pending',   remarks:'Foundation pour scheduled 15th' },
  ]);
  console.log('Indent Requests seeded.');

  console.log('\n✅ All seed data inserted successfully!');
  console.log('Login credentials: email@neev.co.in / neev123');
  process.exit(0);
}

seed().catch(err => { console.error('Seed failed:', err); process.exit(1); });
