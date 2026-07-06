const Inventory = require('../models/Inventory');
const { success, error } = require('../utils/response');

exports.getInventory = async (req, res, next) => {
  try {
    const { low_stock } = req.query;
    let inv = await Inventory.find()
      .populate({
        path: 'produce_id',
        populate: { path: 'farmer_id', select: 'full_name farm_name' }
      })
      .sort({ last_updated: -1 });

    if (low_stock === 'true') {
      inv = inv.filter(i => i.stock_quantity <= i.minimum_stock);
    }

    if (req.user.role === 'Farmer') {
      inv = inv.filter(i => i.produce_id?.farmer_id?._id?.toString() === req.user.farmerId);
    }

    return success(res, inv);
  } catch (err) { next(err); }
};

exports.updateInventory = async (req, res, next) => {
  try {
    const inv = await Inventory.findByIdAndUpdate(req.params.id, {
      ...req.body,
      last_updated: new Date()
    }, { new: true, runValidators: true });
    if (!inv) return error(res, 'Inventory record not found', 404);
    return success(res, inv, 'Inventory updated');
  } catch (err) { next(err); }
};
