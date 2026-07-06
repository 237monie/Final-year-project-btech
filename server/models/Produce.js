const mongoose = require('mongoose');

const produceSchema = new mongoose.Schema({
  produce_id: { type: String, unique: true, required: true },
  farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  plot_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Plot' },
  product_name: { type: String, required: true, trim: true },
  category: { type: String, required: true, trim: true },
  harvest_date: { type: Date, required: true },
  quantity_kg: { type: Number, required: true, min: 0 },
  unit_price: { type: Number, required: true, min: 0 },
  quality_grade: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
  status: { type: String, enum: ['Available', 'Sold', 'Expired', 'Damaged'], default: 'Available' },
  expiry_date: { type: Date }
});

produceSchema.index({ farmer_id: 1 });
produceSchema.index({ status: 1 });
produceSchema.index({ category: 1 });

module.exports = mongoose.model('Produce', produceSchema);
