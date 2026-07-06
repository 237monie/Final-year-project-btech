const mongoose = require('mongoose');

const repaymentSchema = new mongoose.Schema({
  amount: { type: Number, required: true, min: 0 },
  date: { type: Date, default: Date.now }
}, { _id: false });

const loanSchema = new mongoose.Schema({
  loan_id: { type: String, unique: true, required: true },
  farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  loan_amount: { type: Number, required: true, min: 1 },
  interest_rate: { type: Number, default: 5.0 },
  total_repayable: { type: Number, required: true },
  amount_repaid: { type: Number, default: 0 },
  balance: { type: Number, required: true },
  purpose: { type: String, required: true, trim: true },
  issue_date: { type: Date },
  due_date: { type: Date },
  status: { type: String, enum: ['Pending', 'Active', 'Fully Repaid', 'Defaulted', 'Rejected'], default: 'Pending' },
  repayments: [repaymentSchema]
});

loanSchema.index({ farmer_id: 1 });
loanSchema.index({ status: 1 });

module.exports = mongoose.model('Loan', loanSchema);
