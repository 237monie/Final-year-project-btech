const Produce = require('../models/Produce');
const Inventory = require('../models/Inventory');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

exports.getProduce = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Farmer' ? { farmer_id: req.user.farmerId } : {};
    const produce = await Produce.find(filter)
      .populate('farmer_id', 'full_name farm_name farm_location')
      .populate('plot_id', 'plot_name location')
      .sort({ harvest_date: -1 });
    return success(res, produce);
  } catch (err) { next(err); }
};

exports.getCatalog = async (req, res, next) => {
  try {
    const { search, category, location } = req.query;
    const filter = { status: 'Available' };
    if (category) filter.category = new RegExp(category, 'i');
    if (search) filter.product_name = new RegExp(search, 'i');

    let produce = await Produce.find(filter)
      .populate('farmer_id', 'full_name farm_name farm_location phone')
      .sort({ harvest_date: -1 });

    if (location) {
      produce = produce.filter(p =>
        p.farmer_id?.farm_location?.match(new RegExp(location, 'i'))
      );
    }
    return success(res, produce);
  } catch (err) { next(err); }
};

exports.getProduceById = async (req, res, next) => {
  try {
    const produce = await Produce.findById(req.params.id)
      .populate('farmer_id', 'full_name farm_name farm_location phone email')
      .populate('plot_id', 'plot_name location');
    if (!produce) return error(res, 'Produce not found', 404);
    return success(res, produce);
  } catch (err) { next(err); }
};

exports.createProduce = async (req, res, next) => {
  try {
    if (req.user.role !== 'Farmer') return error(res, 'Only farmers can list produce', 403);
    const farmer_id = req.user.farmerId;
    const body = { ...req.body };
    if (!body.plot_id) delete body.plot_id;
    const produce_id = await nextSequentialId(Produce, 'PRD', 'produce_id');
    const produce = await Produce.create({ produce_id, farmer_id, ...body });

    const inventory_id = await nextSequentialId(Inventory, 'INV', 'inventory_id');
    await Inventory.create({
      inventory_id,
      produce_id: produce._id,
      stock_quantity: produce.quantity_kg,
      minimum_stock: req.body.minimum_stock || 10,
      storage_location: req.body.storage_location || '',
      condition: 'Good'
    });

    return success(res, produce, 'Produce listed', 201);
  } catch (err) { next(err); }
};

exports.updateProduce = async (req, res, next) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return error(res, 'Produce not found', 404);
    if (req.user.role === 'Farmer' && produce.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    const body = { ...req.body };
    if (!body.plot_id) delete body.plot_id;
    Object.assign(produce, body);
    await produce.save();
    return success(res, produce, 'Produce updated');
  } catch (err) { next(err); }
};

exports.deleteProduce = async (req, res, next) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return error(res, 'Produce not found', 404);
    if (req.user.role === 'Farmer' && produce.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    await Inventory.deleteOne({ produce_id: produce._id });
    await produce.deleteOne();
    return success(res, null, 'Produce deleted');
  } catch (err) { next(err); }
};
