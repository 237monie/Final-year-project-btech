import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getSales, createSale, updateSale } from '../../api/sales';
import { getProduce } from '../../api/produce';
import { Plus } from 'lucide-react';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();
const STATUS_BADGE = { Paid: 'badge-green', Pending: 'badge-orange', Overdue: 'badge-red' };

const emptyForm = { produce_id: '', buyer_name: '', quantity_sold: '', unit_price: '', payment_method: 'Cash', payment_status: 'Paid' };

export default function FarmerSales() {
  const [sales, setSales] = useState([]);
  const [produce, setProduce] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [total, setTotal] = useState(0);

  const load = () => {
    getSales().then(r => setSales(r.data.data)).catch(() => {});
    getProduce().then(r => setProduce(r.data.data.filter(p => p.status === 'Available'))).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const handle = e => {
    const updated = { ...form, [e.target.name]: e.target.value };
    if (updated.quantity_sold && updated.unit_price) {
      setTotal(parseFloat(updated.quantity_sold) * parseFloat(updated.unit_price));
    }
    setForm(updated);
  };

  const openCreate = () => { setForm(emptyForm); setTotal(0); setModal(true); };

  const save = async e => {
    e.preventDefault();
    try {
      await createSale(form);
      setModal(false);
      setMsg({ type: 'success', text: 'Sale recorded! Stock updated.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error recording sale' });
    }
  };

  const totalRevenue = sales.filter(s => s.payment_status === 'Paid').reduce((s, r) => s + r.total_amount, 0);

  return (
    <Layout title="My Sales">
      <div className="page-header">
        <h1>My Sales</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> Record Sale</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-label">Total Sales</div><div className="stat-value">{sales.length}</div></div>
        <div className="stat-card secondary"><div className="stat-label">Total Revenue (Paid)</div><div className="stat-value" style={{ fontSize: 20 }}>{fmt(totalRevenue)}</div></div>
        <div className="stat-card warning"><div className="stat-label">Pending Payment</div><div className="stat-value">{sales.filter(s=>s.payment_status==='Pending').length}</div></div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Sale ID</th><th>Produce</th><th>Buyer</th><th>Qty (kg)</th><th>Unit Price</th><th>Total</th><th>Method</th><th>Status</th><th>Date</th></tr>
            </thead>
            <tbody>
              {sales.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No sales recorded yet.</td></tr>
              ) : sales.map(s => (
                <tr key={s._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{s.sale_id}</td>
                  <td>{s.produce_id?.product_name}</td>
                  <td>{s.buyer_name}</td>
                  <td>{s.quantity_sold}</td>
                  <td>{fmt(s.unit_price)}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(s.total_amount)}</td>
                  <td>{s.payment_method}</td>
                  <td><span className={`badge ${STATUS_BADGE[s.payment_status]}`}>{s.payment_status}</span></td>
                  <td>{new Date(s.sale_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="Record a Sale" onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-group">
              <label className="form-label">Produce *</label>
              <select className="form-control" name="produce_id" value={form.produce_id} onChange={handle} required>
                <option value="">— Select your produce —</option>
                {produce.map(p => <option key={p._id} value={p._id}>{p.product_name} (FCFA {Number(p.unit_price).toLocaleString()}/kg)</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Buyer Name *</label>
              <input className="form-control" name="buyer_name" value={form.buyer_name} onChange={handle} placeholder="Customer or trader name" required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quantity (kg) *</label>
                <input className="form-control" type="number" step="0.1" min="0.1" name="quantity_sold" value={form.quantity_sold} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Price (FCFA/kg) *</label>
                <input className="form-control" type="number" min="0" name="unit_price" value={form.unit_price} onChange={handle} required />
              </div>
            </div>
            {total > 0 && (
              <div className="alert alert-info" style={{ marginBottom: 12 }}>
                Total Amount: <strong>{fmt(total)}</strong>
              </div>
            )}
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Payment Method *</label>
                <select className="form-control" name="payment_method" value={form.payment_method} onChange={handle}>
                  <option>Cash</option><option>Bank</option><option>Mobile Money</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Payment Status *</label>
                <select className="form-control" name="payment_status" value={form.payment_status} onChange={handle}>
                  <option>Paid</option><option>Pending</option><option>Overdue</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Record Sale</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
