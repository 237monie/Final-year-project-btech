const success = (res, data, message = 'Success', status = 200) =>
  res.status(status).json({ success: true, data, message });

const error = (res, message = 'An error occurred', status = 500) =>
  res.status(status).json({ success: false, data: null, message });

module.exports = { success, error };
