const Report = require('../models/Report');
const Farmer = require('../models/Farmer');
const Produce = require('../models/Produce');
const Inventory = require('../models/Inventory');
const Sale = require('../models/Sale');
const Loan = require('../models/Loan');
const FinancialRecord = require('../models/FinancialRecord');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

const dateFilter = (from, to) => {
  const f = {};
  if (from) f.$gte = new Date(from);
  if (to) f.$lte = new Date(to);
  return Object.keys(f).length ? f : undefined;
};

exports.getReport = async (req, res, next) => {
  try {
    const { type } = req.params;
    const { from, to } = req.query;
    const df = dateFilter(from, to);

    let data = {};
    if (type === 'Member' || type === 'Farmer') {
      const filter = df ? { join_date: df } : {};
      data = await Farmer.find(filter).lean();
    } else if (type === 'Produce') {
      const filter = df ? { harvest_date: df } : {};
      data = await Produce.find(filter).populate('farmer_id', 'full_name farm_name').lean();
    } else if (type === 'Inventory') {
      data = await Inventory.find().populate({ path: 'produce_id', populate: { path: 'farmer_id', select: 'full_name' } }).lean();
    } else if (type === 'Sales') {
      const filter = df ? { sale_date: df } : {};
      data = await Sale.find(filter).populate('produce_id', 'product_name').populate('farmer_id', 'full_name').lean();
    } else if (type === 'Loan') {
      data = await Loan.find(df ? { issue_date: df } : {}).populate('farmer_id', 'full_name farmer_id').lean();
    } else if (type === 'Financial') {
      const filter = df ? { record_date: df } : {};
      data = await FinancialRecord.find(filter).lean();
    } else {
      return error(res, 'Invalid report type', 400);
    }

    const report_id = await nextSequentialId(Report, 'RPT', 'report_id');
    await Report.create({
      report_id,
      report_type: type,
      date_from: from ? new Date(from) : undefined,
      date_to: to ? new Date(to) : undefined,
      generated_by: req.user.username
    });

    return success(res, { type, from, to, data, generated_at: new Date() });
  } catch (err) { next(err); }
};

exports.getReportHistory = async (req, res, next) => {
  try {
    const history = await Report.find().sort({ generated_at: -1 }).limit(100);
    return success(res, history);
  } catch (err) { next(err); }
};
