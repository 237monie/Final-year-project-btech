require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const User = require('../models/User');
const Farmer = require('../models/Farmer');
const Plot = require('../models/Plot');
const Input = require('../models/Input');
const Produce = require('../models/Produce');
const Inventory = require('../models/Inventory');
const Sale = require('../models/Sale');
const Loan = require('../models/Loan');
const FinancialRecord = require('../models/FinancialRecord');

const ADMIN_PASSWORD = 'Admin@2024';
const FARMER_PASSWORD = 'Farmer@2024';

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  await Promise.all([
    User.deleteMany(), Farmer.deleteMany(), Plot.deleteMany(),
    Input.deleteMany(), Produce.deleteMany(), Inventory.deleteMany(),
    Sale.deleteMany(), Loan.deleteMany(), FinancialRecord.deleteMany()
  ]);
  console.log('Collections cleared');

  const adminHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  const admin = await User.create({
    username: 'admin',
    password: adminHash,
    full_name: 'System Administrator',
    email: 'admin@agricoop.cm',
    phone: '+237670000001',
    role: 'Admin'
  });

  const managerHash = await bcrypt.hash('Manager@2024', 12);
  await User.create({
    username: 'manager1',
    password: managerHash,
    full_name: 'Jean-Paul Ekobena',
    email: 'manager@agricoop.cm',
    phone: '+237670000002',
    role: 'Manager'
  });

  const f1Hash = await bcrypt.hash(FARMER_PASSWORD, 12);
  const farmerUser1 = await User.create({
    username: 'farmer_mbah',
    password: f1Hash,
    full_name: 'Emmanuel Mbah',
    email: 'mbah@agri.cm',
    phone: '+237677001001',
    role: 'Farmer'
  });

  const f2Hash = await bcrypt.hash(FARMER_PASSWORD, 12);
  const farmerUser2 = await User.create({
    username: 'farmer_fon',
    password: f2Hash,
    full_name: 'Grace Fon',
    email: 'fon@agri.cm',
    phone: '+237677002002',
    role: 'Farmer'
  });

  const viewerHash = await bcrypt.hash('Viewer@2024', 12);
  await User.create({
    username: 'viewer_tanyi',
    password: viewerHash,
    full_name: 'Samuel Tanyi',
    email: 'tanyi@view.cm',
    phone: '+237677003003',
    role: 'Viewer'
  });

  const farmer1 = await Farmer.create({
    farmer_id: 'FRM-001',
    user_id: farmerUser1._id,
    full_name: 'Emmanuel Mbah',
    phone: '+237677001001',
    email: 'mbah@agri.cm',
    farm_name: 'Mbah Green Farm',
    farm_location: 'Buea Town, Buea',
    farm_size_ha: 3.5,
    crop_types: ['Tomatoes', 'Plantain', 'Cocoyam'],
    farming_experience: 8
  });

  const farmer2 = await Farmer.create({
    farmer_id: 'FRM-002',
    user_id: farmerUser2._id,
    full_name: 'Grace Fon',
    phone: '+237677002002',
    email: 'fon@agri.cm',
    farm_name: 'Fon Organic Farm',
    farm_location: 'Molyko, Buea',
    farm_size_ha: 2.0,
    crop_types: ['Pepper', 'Groundnuts', 'Yam'],
    farming_experience: 5
  });

  const plot1 = await Plot.create({
    plot_id: 'PLT-001', farmer_id: farmer1._id,
    plot_name: 'Upper Field', location: 'Buea Town', size_ha: 1.5,
    soil_type: 'Loamy', current_crop: 'Tomatoes', status: 'In Use'
  });

  await Plot.create({
    plot_id: 'PLT-002', farmer_id: farmer1._id,
    plot_name: 'Lower Field', location: 'Buea Town', size_ha: 2.0,
    soil_type: 'Clay-Loam', current_crop: 'Plantain', status: 'In Use'
  });

  await Plot.create({
    plot_id: 'PLT-003', farmer_id: farmer2._id,
    plot_name: 'Molyko Plot', location: 'Molyko', size_ha: 2.0,
    soil_type: 'Sandy-Loam', current_crop: 'Pepper', status: 'In Use'
  });

  await Input.create({
    input_id: 'INP-001', farmer_id: farmer1._id,
    input_name: 'NPK Fertilizer', category: 'Fertilizer',
    quantity: 50, unit: 'kg', date_acquired: new Date('2024-03-01')
  });

  await Input.create({
    input_id: 'INP-002', farmer_id: farmer1._id,
    input_name: 'Tomato Seeds', category: 'Seed',
    quantity: 500, unit: 'g', date_acquired: new Date('2024-03-05')
  });

  await Input.create({
    input_id: 'INP-003', farmer_id: farmer2._id,
    input_name: 'Groundnut Seeds', category: 'Seed',
    quantity: 20, unit: 'kg', date_acquired: new Date('2024-03-10')
  });

  const produce1 = await Produce.create({
    produce_id: 'PRD-001', farmer_id: farmer1._id, plot_id: plot1._id,
    product_name: 'Fresh Tomatoes', category: 'Vegetables',
    harvest_date: new Date('2024-04-01'), quantity_kg: 500,
    unit_price: 800, quality_grade: 'A', status: 'Available',
    expiry_date: new Date('2024-04-15')
  });

  const produce2 = await Produce.create({
    produce_id: 'PRD-002', farmer_id: farmer1._id,
    product_name: 'Plantain Bunch', category: 'Fruits',
    harvest_date: new Date('2024-04-05'), quantity_kg: 300,
    unit_price: 600, quality_grade: 'B', status: 'Available',
    expiry_date: new Date('2024-04-20')
  });

  const produce3 = await Produce.create({
    produce_id: 'PRD-003', farmer_id: farmer2._id,
    product_name: 'Red Pepper', category: 'Spices',
    harvest_date: new Date('2024-04-03'), quantity_kg: 150,
    unit_price: 1500, quality_grade: 'A', status: 'Available',
    expiry_date: new Date('2024-04-25')
  });

  const inv1 = await Inventory.create({
    inventory_id: 'INV-001', produce_id: produce1._id,
    stock_quantity: 500, minimum_stock: 50, storage_location: 'Warehouse A', condition: 'Good'
  });

  await Inventory.create({
    inventory_id: 'INV-002', produce_id: produce2._id,
    stock_quantity: 300, minimum_stock: 30, storage_location: 'Warehouse A', condition: 'Good'
  });

  await Inventory.create({
    inventory_id: 'INV-003', produce_id: produce3._id,
    stock_quantity: 150, minimum_stock: 20, storage_location: 'Warehouse B', condition: 'Good'
  });

  const sale1 = await Sale.create({
    sale_id: 'SAL-001', produce_id: produce1._id, farmer_id: farmer1._id,
    buyer_name: 'Ngwa Market Traders',
    quantity_sold: 100, unit_price: 800, total_amount: 80000,
    payment_method: 'Cash', payment_status: 'Paid',
    sale_date: new Date('2024-04-08')
  });

  inv1.stock_quantity -= 100;
  await inv1.save();

  const sale2 = await Sale.create({
    sale_id: 'SAL-002', produce_id: produce3._id, farmer_id: farmer2._id,
    buyer_name: 'Molyko Restaurant',
    quantity_sold: 30, unit_price: 1500, total_amount: 45000,
    payment_method: 'Mobile Money', payment_status: 'Paid',
    sale_date: new Date('2024-04-10')
  });

  await FinancialRecord.create({
    record_id: 'FIN-001', type: 'Income', category: 'Sales Revenue',
    amount: 80000, description: 'Sale to Ngwa Market Traders', source_sale_id: sale1._id,
    record_date: new Date('2024-04-08')
  });

  await FinancialRecord.create({
    record_id: 'FIN-002', type: 'Income', category: 'Sales Revenue',
    amount: 45000, description: 'Sale to Molyko Restaurant', source_sale_id: sale2._id,
    record_date: new Date('2024-04-10')
  });

  await FinancialRecord.create({
    record_id: 'FIN-003', type: 'Expense', category: 'Operational',
    amount: 15000, description: 'Warehouse rental fee', record_date: new Date('2024-04-01')
  });

  await FinancialRecord.create({
    record_id: 'FIN-004', type: 'Expense', category: 'Inputs',
    amount: 25000, description: 'Fertilizer procurement subsidy', record_date: new Date('2024-04-05')
  });

  const totalRepayable1 = 150000 + (150000 * 5.0 / 100);
  await Loan.create({
    loan_id: 'LNS-001', farmer_id: farmer1._id,
    loan_amount: 150000, interest_rate: 5.0,
    total_repayable: totalRepayable1,
    amount_repaid: 30000,
    balance: totalRepayable1 - 30000,
    purpose: 'Purchase fertilizer and seeds for next season',
    issue_date: new Date('2024-03-15'),
    due_date: new Date('2024-09-15'),
    status: 'Active',
    repayments: [{ amount: 30000, date: new Date('2024-04-15') }]
  });

  const totalRepayable2 = 100000 + (100000 * 5.0 / 100);
  await Loan.create({
    loan_id: 'LNS-002', farmer_id: farmer2._id,
    loan_amount: 100000, interest_rate: 5.0,
    total_repayable: totalRepayable2,
    amount_repaid: totalRepayable2,
    balance: 0,
    purpose: 'Buy irrigation equipment',
    issue_date: new Date('2024-01-10'),
    due_date: new Date('2024-06-10'),
    status: 'Fully Repaid',
    repayments: [
      { amount: 50000, date: new Date('2024-03-10') },
      { amount: totalRepayable2 - 50000, date: new Date('2024-04-10') }
    ]
  });

  console.log('\n========================================');
  console.log('  AgriCoop Seed Complete!');
  console.log('========================================');
  console.log('\nAdmin Login:');
  console.log('  Email:    admin@agricoop.cm');
  console.log('  Password: ' + ADMIN_PASSWORD);
  console.log('\nManager Login:');
  console.log('  Email:    manager@agricoop.cm');
  console.log('  Password: Manager@2024');
  console.log('\nFarmer 1 Login:');
  console.log('  Email:    mbah@agri.cm');
  console.log('  Password: ' + FARMER_PASSWORD);
  console.log('\nFarmer 2 Login:');
  console.log('  Email:    fon@agri.cm');
  console.log('  Password: ' + FARMER_PASSWORD);
  console.log('\nViewer Login:');
  console.log('  Email:    tanyi@view.cm');
  console.log('  Password: Viewer@2024');
  console.log('========================================\n');

  await mongoose.disconnect();
}

seed().catch(err => { console.error('Seed error:', err); process.exit(1); });
