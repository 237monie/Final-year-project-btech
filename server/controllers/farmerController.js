const { validationResult } = require('express-validator');
const Farmer = require('../models/Farmer');
const User = require('../models/User');
const Plot = require('../models/Plot');
const Input = require('../models/Input');
const Produce = require('../models/Produce');
const Sale = require('../models/Sale');
const Loan = require('../models/Loan');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

exports.getFarmers = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (search) {
      const regex = new RegExp(search, 'i');
      filter.$or = [{ full_name: regex }, { phone: regex }, { farm_location: regex }];
    }
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [farmers, total] = await Promise.all([
      Farmer.find(filter).skip(skip).limit(parseInt(limit)).sort({ join_date: -1 }),
      Farmer.countDocuments(filter)
    ]);
    return success(res, { farmers, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) });
  } catch (err) { next(err); }
};

exports.getFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id);
    if (!farmer) return error(res, 'Farmer not found', 404);

    const [plots, inputs, produce, sales, loans] = await Promise.all([
      Plot.find({ farmer_id: farmer._id }),
      Input.find({ farmer_id: farmer._id }),
      Produce.find({ farmer_id: farmer._id }),
      Sale.find({ farmer_id: farmer._id }).sort({ sale_date: -1 }),
      Loan.find({ farmer_id: farmer._id })
    ]);

    return success(res, { farmer, plots, inputs, produce, sales, loans });
  } catch (err) { next(err); }
};

exports.getMyProfile = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.user.farmerId);
    if (!farmer) return error(res, 'Farmer profile not found', 404);
    return success(res, farmer);
  } catch (err) { next(err); }
};

exports.updateMyProfile = async (req, res, next) => {
  try {
    const { farm_name, farm_location, farm_size_ha, crop_types, farming_experience } = req.body;
    const update = {};
    if (farm_name) update.farm_name = farm_name;
    if (farm_location) update.farm_location = farm_location;
    if (farm_size_ha) update.farm_size_ha = parseFloat(farm_size_ha);
    if (crop_types) update.crop_types = Array.isArray(crop_types) ? crop_types : crop_types.split(',').map(s => s.trim());
    if (farming_experience !== undefined) update.farming_experience = parseInt(farming_experience);

    const farmer = await Farmer.findByIdAndUpdate(req.user.farmerId, update, { new: true, runValidators: true });
    return success(res, farmer, 'Profile updated');
  } catch (err) { next(err); }
};

exports.createFarmer = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return error(res, errors.array()[0].msg, 400);
    const farmer_id = await nextSequentialId(Farmer, 'FRM', 'farmer_id');
    const farmer = await Farmer.create({ farmer_id, ...req.body });
    return success(res, farmer, 'Farmer registered', 201);
  } catch (err) { next(err); }
};

exports.updateFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!farmer) return error(res, 'Farmer not found', 404);
    return success(res, farmer, 'Farmer updated');
  } catch (err) { next(err); }
};

exports.deleteFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findByIdAndUpdate(req.params.id, { status: 'Inactive' }, { new: true });
    if (!farmer) return error(res, 'Farmer not found', 404);
    return success(res, farmer, 'Farmer deactivated');
  } catch (err) { next(err); }
};
