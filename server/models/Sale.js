const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
  sale_id: { type: String, unique: true, required: true },
  produce_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Produce', required: true },
  farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  buyer_name: { type: String, required: true, trim: true },
  quantity_sold: { type: Number, required: true, min: 0 },
  unit_price: { type: Number, required: true, min: 0 },
  total_amount: { type: Number, required: true, min: 0 },
  payment_method: { type: String, enum: ['Cash', 'Bank', 'Mobile Money'], required: true },
  payment_status: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
  sale_date: { type: Date, default: Date.now }
});

saleSchema.index({ farmer_id: 1 });
saleSchema.index({ sale_date: -1 });

module.exports = mongoose.model('Sale', saleSchema);
