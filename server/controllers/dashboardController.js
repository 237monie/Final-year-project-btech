const Farmer = require('../models/Farmer');
const Produce = require('../models/Produce');
const Inventory = require('../models/Inventory');
const Sale = require('../models/Sale');
const Loan = require('../models/Loan');
const FinancialRecord = require('../models/FinancialRecord');
const User = require('../models/User');
const { success } = require('../utils/response');

exports.getDashboard = async (req, res, next) => {
  try {
    const role = req.user.role;

    if (role === 'Farmer') {
      const farmerId = req.user.farmerId;
      const [produce, sales, loans, inventories] = await Promise.all([
        Produce.find({ farmer_id: farmerId }),
        Sale.find({ farmer_id: farmerId }),
        Loan.find({ farmer_id: farmerId }),
        Inventory.find().populate('produce_id').then(inv =>
          inv.filter(i => i.produce_id?.farmer_id?.toString() === farmerId)
        )
      ]);

      const totalRevenue = sales.filter(s => s.payment_status === 'Paid').reduce((s, r) => s + r.total_amount, 0);
      const activeLoans = loans.filter(l => l.status === 'Active');
      const lowStock = inventories.filter(i => i.stock_quantity <= i.minimum_stock);

      return success(res, {
        role,
        kpis: {
          totalProduce: produce.length,
          availableProduce: produce.filter(p => p.status === 'Available').length,
          totalSales: sales.length,
          totalRevenue,
          activeLoans: activeLoans.length,
          loanBalance: activeLoans.reduce((s, l) => s + l.balance, 0),
          lowStockAlerts: lowStock.length
        }
      });
    }

    if (role === 'Admin' || role === 'Manager') {
      const [
        totalFarmers, activeFarmers, totalUsers,
        produce, inventory,
        salesData, loansData, financeData
      ] = await Promise.all([
        Farmer.countDocuments(),
        Farmer.countDocuments({ status: 'Active' }),
        User.countDocuments(),
        Produce.find().lean(),
        Inventory.find().lean(),
        Sale.find().sort({ sale_date: -1 }).lean(),
        Loan.find().lean(),
        FinancialRecord.find().lean()
      ]);

      const totalIncome = financeData.filter(f => f.type === 'Income').reduce((s, r) => s + r.amount, 0);
      const totalExpense = financeData.filter(f => f.type === 'Expense').reduce((s, r) => s + r.amount, 0);
      const netBalance = totalIncome - totalExpense;

      const monthlySales = buildMonthlySales(salesData);
      const loanStatusBreakdown = buildLoanStatus(loansData);
      const incomeVsExpense = buildIncomeVsExpense(financeData);
      const produceByCategory = buildProduceByCategory(produce);
      const lowStock = inventory.filter(i => i.stock_quantity <= i.minimum_stock);

      return success(res, {
        role,
        kpis: {
          totalFarmers,
          activeFarmers,
          totalUsers,
          totalProduce: produce.length,
          availableProduce: produce.filter(p => p.status === 'Available').length,
          totalSalesValue: salesData.reduce((s, r) => s + r.total_amount, 0),
          activeLoans: loansData.filter(l => l.status === 'Active').length,
          netBalance,
          lowStockAlerts: lowStock.length
        },
        charts: { monthlySales, loanStatusBreakdown, incomeVsExpense, produceByCategory }
      });
    }

    return success(res, { role, kpis: {} });
  } catch (err) { next(err); }
};

function buildMonthlySales(sales) {
  const months = {};
  sales.forEach(s => {
    const key = new Date(s.sale_date).toLocaleString('default', { month: 'short', year: '2-digit' });
    months[key] = (months[key] || 0) + s.total_amount;
  });
  const labels = Object.keys(months).slice(-6);
  return { labels, data: labels.map(k => months[k]) };
}

function buildLoanStatus(loans) {
  const counts = { Active: 0, 'Fully Repaid': 0, Defaulted: 0, Pending: 0, Rejected: 0 };
  loans.forEach(l => { counts[l.status] = (counts[l.status] || 0) + 1; });
  return { labels: Object.keys(counts), data: Object.values(counts) };
}

function buildIncomeVsExpense(records) {
  const months = {};
  records.forEach(r => {
    const key = new Date(r.record_date).toLocaleString('default', { month: 'short', year: '2-digit' });
    if (!months[key]) months[key] = { income: 0, expense: 0 };
    if (r.type === 'Income') months[key].income += r.amount;
    else months[key].expense += r.amount;
  });
  const labels = Object.keys(months).slice(-6);
  return {
    labels,
    income: labels.map(k => months[k].income),
    expense: labels.map(k => months[k].expense)
  };
}

function buildProduceByCategory(produce) {
  const cats = {};
  produce.forEach(p => { cats[p.category] = (cats[p.category] || 0) + 1; });
  return { labels: Object.keys(cats), data: Object.values(cats) };
}
