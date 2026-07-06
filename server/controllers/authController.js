const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Farmer = require('../models/Farmer');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

const COOKIE_OPTS = {
  httpOnly: true,
  sameSite: 'Strict',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000
};

const issueToken = (user, farmerId = null) => {
  return jwt.sign(
    { id: user._id, username: user.username, role: user.role, farmerId },
    process.env.JWT_SECRET,
    { expiresIn: '24h' }
  );
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return error(res, errors.array()[0].msg, 400);

    const { email_or_username, password } = req.body;
    const user = await User.findOne({
      $or: [{ email: email_or_username.toLowerCase() }, { username: email_or_username }],
      status: 'Active'
    }).select('+password');

    if (!user) return error(res, 'Invalid credentials', 401);

    const match = await bcrypt.compare(password, user.password);
    if (!match) return error(res, 'Invalid credentials', 401);

    let farmerId = null;
    if (user.role === 'Farmer') {
      const farmer = await Farmer.findOne({ user_id: user._id });
      if (farmer) farmerId = farmer._id.toString();
    }

    const token = issueToken(user, farmerId);
    res.cookie('token', token, COOKIE_OPTS);
    return success(res, {
      user: { id: user._id, username: user.username, full_name: user.full_name, role: user.role, farmerId }
    }, 'Logged in');
  } catch (err) { next(err); }
};

exports.logout = (req, res) => {
  res.clearCookie('token');
  return success(res, null, 'Logged out');
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return error(res, 'User not found', 404);
    return success(res, {
      id: user._id, username: user.username, full_name: user.full_name,
      email: user.email, phone: user.phone, role: user.role, farmerId: req.user.farmerId
    });
  } catch (err) { next(err); }
};

exports.registerFarmer = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return error(res, errors.array()[0].msg, 400);

    const {
      full_name, phone, email, password, username,
      farm_name, farm_location, farm_size_ha, crop_types, farming_experience
    } = req.body;

    const hash = await bcrypt.hash(password, 12);
    const user = await User.create({
      username: username || email.split('@')[0],
      password: hash,
      full_name,
      email,
      phone,
      role: 'Farmer'
    });

    const farmer_id = await nextSequentialId(Farmer, 'FRM', 'farmer_id');
    const farmer = await Farmer.create({
      farmer_id,
      user_id: user._id,
      full_name,
      phone,
      email,
      farm_name,
      farm_location,
      farm_size_ha: parseFloat(farm_size_ha),
      crop_types: Array.isArray(crop_types) ? crop_types : crop_types.split(',').map(s => s.trim()),
      farming_experience: farming_experience ? parseInt(farming_experience) : undefined
    });

    const token = issueToken(user, farmer._id.toString());
    res.cookie('token', token, COOKIE_OPTS);
    return success(res, {
      user: { id: user._id, username: user.username, full_name: user.full_name, role: user.role, farmerId: farmer._id }
    }, 'Farmer registered', 201);
  } catch (err) { next(err); }
};

exports.registerViewer = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return error(res, errors.array()[0].msg, 400);

    const { full_name, email, phone, password, username } = req.body;
    const hash = await bcrypt.hash(password, 12);

    const user = await User.create({
      username: username || email.split('@')[0],
      password: hash,
      full_name,
      email,
      phone,
      role: 'Viewer'
    });

    const token = issueToken(user);
    res.cookie('token', token, COOKIE_OPTS);
    return success(res, {
      user: { id: user._id, username: user.username, full_name: user.full_name, role: user.role }
    }, 'Viewer registered', 201);
  } catch (err) { next(err); }
};
