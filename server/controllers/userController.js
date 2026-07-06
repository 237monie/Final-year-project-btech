const bcrypt = require('bcrypt');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const { success, error } = require('../utils/response');

exports.getUsers = async (req, res, next) => {
  try {
    const { role, status } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (status) filter.status = status;
    const users = await User.find(filter).sort({ created_at: -1 });
    return success(res, users);
  } catch (err) { next(err); }
};

exports.getUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return error(res, 'User not found', 404);
    return success(res, user);
  } catch (err) { next(err); }
};

exports.createUser = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return error(res, errors.array()[0].msg, 400);

    const { full_name, email, phone, password, role } = req.body;
    if (!['Manager'].includes(role)) {
      return error(res, 'Admin can only create Manager accounts via this endpoint', 400);
    }

    const hash = await bcrypt.hash(password, 12);
    const username = email.split('@')[0] + '_' + Date.now().toString().slice(-4);
    const user = await User.create({ username, password: hash, full_name, email, phone, role });
    return success(res, user, 'User created', 201);
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const { full_name, phone, status } = req.body;
    const update = {};
    if (full_name) update.full_name = full_name;
    if (phone) update.phone = phone;
    if (status) update.status = status;

    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!user) return error(res, 'User not found', 404);
    return success(res, user, 'User updated');
  } catch (err) { next(err); }
};

exports.deactivateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { status: 'Inactive' }, { new: true });
    if (!user) return error(res, 'User not found', 404);
    return success(res, user, 'User deactivated');
  } catch (err) { next(err); }
};
