const mongoose = require('mongoose');

const inputSchema = new mongoose.Schema({
  input_id: { type: String, unique: true, required: true },
  farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  input_name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Seed', 'Fertilizer', 'Pesticide', 'Tool', 'Other'], required: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true },
  date_acquired: { type: Date, required: true }
});

inputSchema.index({ farmer_id: 1 });

module.exports = mongoose.model('Input', inputSchema);
