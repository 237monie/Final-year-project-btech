const Sale = require('../models/Sale');
const Produce = require('../models/Produce');
const Inventory = require('../models/Inventory');
const { nextSequentialId } = require('../utils/idGenerator');
const { createIncomeFromSale } = require('../services/financeService');
const { success, error } = require('../utils/response');

exports.getSales = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Farmer' ? { farmer_id: req.user.farmerId } : {};
    const { from, to } = req.query;
    if (from) filter.sale_date = { ...filter.sale_date, $gte: new Date(from) };
    if (to) filter.sale_date = { ...filter.sale_date, $lte: new Date(to) };

    const sales = await Sale.find(filter)
      .populate('produce_id', 'product_name category')
      .populate('farmer_id', 'full_name farm_name')
      .sort({ sale_date: -1 });
    return success(res, sales);
  } catch (err) { next(err); }
};

exports.createSale = async (req, res, next) => {
  try {
    if (req.user.role !== 'Farmer') return error(res, 'Only farmers can record sales', 403);

    const { produce_id, buyer_name, quantity_sold, unit_price, payment_method, payment_status } = req.body;

    const produce = await Produce.findById(produce_id);
    if (!produce) return error(res, 'Produce not found', 404);
    if (produce.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden: not your produce', 403);

    const inventory = await Inventory.findOne({ produce_id: produce._id });
    if (!inventory) return error(res, 'Inventory record not found', 404);
    if (inventory.stock_quantity < quantity_sold)
      return error(res, `Insufficient stock. Available: ${inventory.stock_quantity}kg`, 400);

    const total_amount = parseFloat(quantity_sold) * parseFloat(unit_price);
    const sale_id = await nextSequentialId(Sale, 'SAL', 'sale_id');

    const sale = await Sale.create({
      sale_id,
      produce_id: produce._id,
      farmer_id: req.user.farmerId,
      buyer_name,
      quantity_sold: parseFloat(quantity_sold),
      unit_price: parseFloat(unit_price),
      total_amount,
      payment_method,
      payment_status: payment_status || 'Paid'
    });

    inventory.stock_quantity -= parseFloat(quantity_sold);
    inventory.last_updated = new Date();
    await inventory.save();

    if (inventory.stock_quantity <= 0) {
      produce.status = 'Sold';
      await produce.save();
    }

    if (sale.payment_status === 'Paid') {
      await createIncomeFromSale(sale);
    }

    return success(res, sale, 'Sale recorded', 201);
  } catch (err) { next(err); }
};

exports.updateSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return error(res, 'Sale not found', 404);
    if (req.user.role === 'Farmer' && sale.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);

    const wasNotPaid = sale.payment_status !== 'Paid';
    Object.assign(sale, req.body);
    await sale.save();

    if (wasNotPaid && sale.payment_status === 'Paid') {
      await createIncomeFromSale(sale);
    }

    return success(res, sale, 'Sale updated');
  } catch (err) { next(err); }
};

exports.deleteSale = async (req, res, next) => {
  try {
    const sale = await Sale.findById(req.params.id);
    if (!sale) return error(res, 'Sale not found', 404);
    if (req.user.role === 'Farmer' && sale.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    await sale.deleteOne();
    return success(res, null, 'Sale deleted');
  } catch (err) { next(err); }
};
