const Loan = require('../models/Loan');

async function recalcLoanBalance(loan) {
  loan.amount_repaid = loan.repayments.reduce((sum, r) => sum + r.amount, 0);
  loan.balance = loan.total_repayable - loan.amount_repaid;

  if (loan.balance <= 0) {
    loan.balance = 0;
    loan.status = 'Fully Repaid';
  } else if (loan.due_date && new Date() > loan.due_date) {
    loan.status = 'Defaulted';
  } else {
    loan.status = 'Active';
  }

  return loan.save();
}

module.exports = { recalcLoanBalance };
