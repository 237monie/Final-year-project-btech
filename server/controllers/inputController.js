const Input = require('../models/Input');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

exports.getInputs = async (req, res, next) => {
  try {
    const filter = req.user.role === 'Farmer' ? { farmer_id: req.user.farmerId } : {};
    const inputs = await Input.find(filter).populate('farmer_id', 'full_name farm_name').sort({ date_acquired: -1 });
    return success(res, inputs);
  } catch (err) { next(err); }
};

exports.createInput = async (req, res, next) => {
  try {
    const farmer_id = req.user.farmerId;
    const input_id = await nextSequentialId(Input, 'INP', 'input_id');
    const input = await Input.create({ input_id, farmer_id, ...req.body });
    return success(res, input, 'Input recorded', 201);
  } catch (err) { next(err); }
};

exports.updateInput = async (req, res, next) => {
  try {
    const input = await Input.findById(req.params.id);
    if (!input) return error(res, 'Input not found', 404);
    if (input.farmer_id.toString() !== req.user.farmerId) return error(res, 'Forbidden', 403);
    Object.assign(input, req.body);
    await input.save();
    return success(res, input, 'Input updated');
  } catch (err) { next(err); }
};

exports.deleteInput = async (req, res, next) => {
  try {
    const input = await Input.findById(req.params.id);
    if (!input) return error(res, 'Input not found', 404);
    if (input.farmer_id.toString() !== req.user.farmerId) return error(res, 'Forbidden', 403);
    await input.deleteOne();
    return success(res, null, 'Input deleted');
  } catch (err) { next(err); }
};
