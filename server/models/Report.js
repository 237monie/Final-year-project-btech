const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  report_id: { type: String, unique: true, required: true },
  report_type: {
    type: String,
    enum: ['Member', 'Farmer', 'Produce', 'Inventory', 'Sales', 'Loan', 'Financial'],
    required: true
  },
  date_from: { type: Date },
  date_to: { type: Date },
  generated_by: { type: String, required: true },
  generated_at: { type: Date, default: Date.now }
});

reportSchema.index({ generated_at: -1 });

module.exports = mongoose.model('Report', reportSchema);
