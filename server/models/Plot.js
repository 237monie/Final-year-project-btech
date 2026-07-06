const mongoose = require('mongoose');

const plotSchema = new mongoose.Schema({
  plot_id: { type: String, unique: true, required: true },
  farmer_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Farmer', required: true },
  plot_name: { type: String, required: true, trim: true },
  location: { type: String, required: true, trim: true },
  size_ha: { type: Number, required: true, min: 0.01 },
  soil_type: { type: String, trim: true },
  current_crop: { type: String, trim: true },
  status: { type: String, enum: ['Available', 'In Use', 'Fallow'], default: 'Available' },
  created_at: { type: Date, default: Date.now }
});

plotSchema.index({ farmer_id: 1 });

module.exports = mongoose.model('Plot', plotSchema);
