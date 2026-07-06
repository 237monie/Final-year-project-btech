const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
  farmer_id: { type: String, unique: true, required: true },
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  full_name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  farm_name: { type: String, required: true, trim: true },
  farm_location: { type: String, required: true, trim: true },
  farm_size_ha: { type: Number, required: true, min: 0.1 },
  crop_types: { type: [String], required: true, validate: v => v.length >= 1 },
  farming_experience: { type: Number, min: 0 },
  join_date: { type: Date, default: Date.now },
  status: { type: String, enum: ['Active', 'Inactive', 'Suspended'], default: 'Active' }
});

farmerSchema.index({ full_name: 1 });
farmerSchema.index({ phone: 1 });
farmerSchema.index({ farm_location: 1 });

module.exports = mongoose.model('Farmer', farmerSchema);
