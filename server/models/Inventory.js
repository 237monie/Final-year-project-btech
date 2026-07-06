const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  inventory_id: { type: String, unique: true, required: true },
  produce_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Produce', unique: true, required: true },
  stock_quantity: { type: Number, required: true, min: 0 },
  minimum_stock: { type: Number, default: 10 },
  storage_location: { type: String, trim: true },
  condition: { type: String, enum: ['Good', 'Fair', 'Poor'], default: 'Good' },
  last_updated: { type: Date, default: Date.now }
});


module.exports = mongoose.model('Inventory', inventorySchema);
