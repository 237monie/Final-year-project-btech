const counters = {};

async function nextSequentialId(Model, prefix, field) {
  const last = await Model.findOne({}, { [field]: 1 })
    .sort({ [field]: -1 })
    .lean();

  if (!last || !last[field]) return `${prefix}-001`;

  const num = parseInt(last[field].split('-')[1], 10);
  return `${prefix}-${String(num + 1).padStart(3, '0')}`;
}

module.exports = { nextSequentialId };
