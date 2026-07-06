const mongoose = require('mongoose');

const financialRecordSchema = new mongoose.Schema({
  record_id: { type: String, unique: true, required: true },
  type: { type: String, enum: ['Income', 'Expense'], required: true },
  category: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  description: { type: String, trim: true },
  source_sale_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Sale' },
  record_date: { type: Date, default: Date.now }
});

financialRecordSchema.index({ type: 1 });
financialRecordSchema.index({ record_date: -1 });

module.exports = mongoose.model('FinancialRecord', financialRecordSchema);
