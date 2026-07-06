const FinancialRecord = require('../models/FinancialRecord');
const { nextSequentialId } = require('../utils/idGenerator');
const { success, error } = require('../utils/response');

exports.getRecords = async (req, res, next) => {
  try {
    const { type, from, to } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (from) filter.record_date = { ...filter.record_date, $gte: new Date(from) };
    if (to) filter.record_date = { ...filter.record_date, $lte: new Date(to) };

    const records = await FinancialRecord.find(filter).sort({ record_date: -1 });
    return success(res, records);
  } catch (err) { next(err); }
};

exports.createRecord = async (req, res, next) => {
  try {
    const { type, category, amount, description, record_date } = req.body;
    const record_id = await nextSequentialId(FinancialRecord, 'FIN', 'record_id');
    const record = await FinancialRecord.create({
      record_id, type, category, amount, description, record_date: record_date || new Date()
    });
    return success(res, record, 'Financial record created', 201);
  } catch (err) { next(err); }
};

exports.updateRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!record) return error(res, 'Record not found', 404);
    return success(res, record, 'Record updated');
  } catch (err) { next(err); }
};

exports.deleteRecord = async (req, res, next) => {
  try {
    const record = await FinancialRecord.findById(req.params.id);
    if (!record) return error(res, 'Record not found', 404);
    if (record.source_sale_id) return error(res, 'Cannot delete auto-generated income records', 400);
    await record.deleteOne();
    return success(res, null, 'Record deleted');
  } catch (err) { next(err); }
};
