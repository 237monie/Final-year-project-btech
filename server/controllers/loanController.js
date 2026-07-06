const Loan = require('../models/Loan');
const Farmer = require('../models/Farmer');
const { nextSequentialId } = require('../utils/idGenerator');
const { recalcLoanBalance } = require('../services/loanService');
const { success, error } = require('../utils/response');

exports.getLoans = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Farmer' ? { farmer_id: req.user.farmerId } : {};
    const { status } = req.query;
    if (status) filter.status = status;

    const loans = await Loan.find(filter)
      .populate('farmer_id', 'full_name farm_name farmer_id')
      .sort({ _id: -1 });

    const now = new Date();
    for (const loan of loans) {
      if (loan.status === 'Active' && loan.due_date && loan.due_date < now && loan.balance > 0) {
        loan.status = 'Defaulted';
        await loan.save();
      }
    }

    return success(res, loans);
  } catch (err) { next(err); }
};

exports.getLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id).populate('farmer_id', 'full_name farm_name farmer_id');
    if (!loan) return error(res, 'Loan not found', 404);
    if (req.user.role === 'Farmer' && loan.farmer_id._id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    return success(res, loan);
  } catch (err) { next(err); }
};

exports.applyLoan = async (req, res, next) => {
  try {
    if (req.user.role !== 'Farmer') return error(res, 'Only farmers can apply for loans', 403);

    const farmer = await Farmer.findById(req.user.farmerId);
    if (!farmer || farmer.status !== 'Active') return error(res, 'Only active farmers may apply for loans', 400);

    const { loan_amount, interest_rate = 5.0, purpose, due_date } = req.body;
    const principal = parseFloat(loan_amount);
    const rate = parseFloat(interest_rate);
    const total_repayable = principal + (principal * rate / 100);

    const loan_id = await nextSequentialId(Loan, 'LNS', 'loan_id');
    const loan = await Loan.create({
      loan_id,
      farmer_id: req.user.farmerId,
      loan_amount: principal,
      interest_rate: rate,
      total_repayable,
      balance: total_repayable,
      purpose,
      due_date: due_date ? new Date(due_date) : undefined,
      status: 'Pending'
    });

    return success(res, loan, 'Loan application submitted', 201);
  } catch (err) { next(err); }
};

exports.approveLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return error(res, 'Loan not found', 404);
    if (loan.status !== 'Pending') return error(res, 'Only pending loans can be approved', 400);

    loan.status = 'Active';
    loan.issue_date = new Date();
    if (req.body.due_date) loan.due_date = new Date(req.body.due_date);
    await loan.save();
    return success(res, loan, 'Loan approved');
  } catch (err) { next(err); }
};

exports.rejectLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return error(res, 'Loan not found', 404);
    loan.status = 'Rejected';
    await loan.save();
    return success(res, loan, 'Loan rejected');
  } catch (err) { next(err); }
};

exports.addRepayment = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return error(res, 'Loan not found', 404);
    if (req.user.role === 'Farmer' && loan.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    if (!['Active', 'Defaulted'].includes(loan.status))
      return error(res, 'Cannot add repayment to this loan', 400);

    const amount = parseFloat(req.body.amount);
    if (amount <= 0) return error(res, 'Repayment amount must be positive', 400);

    loan.repayments.push({ amount, date: req.body.date ? new Date(req.body.date) : new Date() });
    await recalcLoanBalance(loan);
    return success(res, loan, 'Repayment recorded');
  } catch (err) { next(err); }
};

exports.deleteLoan = async (req, res, next) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return error(res, 'Loan not found', 404);
    if (loan.status !== 'Pending') return error(res, 'Only pending loans can be deleted', 400);
    await loan.deleteOne();
    return success(res, null, 'Loan deleted');
  } catch (err) { next(err); }
};
