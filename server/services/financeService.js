const FinancialRecord = require('../models/FinancialRecord');
const { nextSequentialId } = require('../utils/idGenerator');

async function createIncomeFromSale(sale) {
  const record_id = await nextSequentialId(FinancialRecord, 'FIN', 'record_id');
  await FinancialRecord.create({
    record_id,
    type: 'Income',
    category: 'Sales Revenue',
    amount: sale.total_amount,
    description: `Sale to ${sale.buyer_name} — ${sale.quantity_sold}kg`,
    source_sale_id: sale._id,
    record_date: sale.sale_date || new Date()
  });
}

module.exports = { createIncomeFromSale };
