const Plot = require('../models/Plot');
const Farmer = require('../models/Farmer');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

const getScope = (req) => {
  if (req.user.role === 'Farmer') return { farmer_id: req.user.farmerId };
  return {};
};

exports.getPlots = async (req, res, next) => {
  try {
    const filter = getScope(req);
    const plots = await Plot.find(filter).populate('farmer_id', 'full_name farm_name').sort({ created_at: -1 });
    return success(res, plots);
  } catch (err) { next(err); }
};

exports.getPlot = async (req, res, next) => {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) return error(res, 'Plot not found', 404);
    if (req.user.role === 'Farmer' && plot.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    return success(res, plot);
  } catch (err) { next(err); }
};

exports.createPlot = async (req, res, next) => {
  try {
    let farmer_id = req.user.farmerId;
    if (req.user.role !== 'Farmer') {
      const farmer = await Farmer.findById(req.body.farmer_id);
      if (!farmer) return error(res, 'Farmer not found', 404);
      farmer_id = farmer._id;
    }
    const plot_id = await nextSequentialId(Plot, 'PLT', 'plot_id');
    const plot = await Plot.create({ plot_id, farmer_id, ...req.body });
    return success(res, plot, 'Plot created', 201);
  } catch (err) { next(err); }
};

exports.updatePlot = async (req, res, next) => {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) return error(res, 'Plot not found', 404);
    if (req.user.role === 'Farmer' && plot.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    Object.assign(plot, req.body);
    await plot.save();
    return success(res, plot, 'Plot updated');
  } catch (err) { next(err); }
};

exports.deletePlot = async (req, res, next) => {
  try {
    const plot = await Plot.findById(req.params.id);
    if (!plot) return error(res, 'Plot not found', 404);
    if (req.user.role === 'Farmer' && plot.farmer_id.toString() !== req.user.farmerId)
      return error(res, 'Forbidden', 403);
    await plot.deleteOne();
    return success(res, null, 'Plot deleted');
  } catch (err) { next(err); }
};
