import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getFinance, createRecord, deleteRecord } from '../../api/finance';
import { Plus, Trash2 } from 'lucide-react';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();

export default function ManagerFinance() {
  const [records, setRecords] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ type: 'Income', category: '', amount: '', description: '', record_date: '' });
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getFinance({ from: from || undefined, to: to || undefined }).then(r => setRecords(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    try {
      await createRecord(form);
      setModal(false);
      setMsg({ type: 'success', text: 'Record created' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this record?')) return;
    try { await deleteRecord(id); load(); } catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Cannot delete auto-generated records' }); }
  };

  const income = records.filter(r => r.type === 'Income').reduce((s, r) => s + r.amount, 0);
  const expense = records.filter(r => r.type === 'Expense').reduce((s, r) => s + r.amount, 0);

  return (
    <Layout title="Financial Records">
      <div className="page-header">
        <h1>Financial Records</h1>
        <button className="btn btn-primary" onClick={() => { setForm({ type: 'Income', category: '', amount: '', description: '', record_date: '' }); setModal(true); }}><Plus size={16}/> Add Record</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div><label className="form-label">From</label><input className="form-control" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
          <div><label className="form-label">To</label><input className="form-control" type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
          <button className="btn btn-primary" onClick={load}>Filter</button>
          <button className="btn btn-secondary" onClick={() => { setFrom(''); setTo(''); setTimeout(load, 0); }}>Clear</button>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-label">Total Income</div><div className="stat-value" style={{ color: 'var(--primary)', fontSize: 20 }}>{fmt(income)}</div></div>
        <div className="stat-card danger"><div className="stat-label">Total Expenses</div><div className="stat-value" style={{ fontSize: 20 }}>{fmt(expense)}</div></div>
        <div className="stat-card info"><div className="stat-label">Net Balance</div><div className="stat-value" style={{ fontSize: 20, color: income - expense >= 0 ? 'var(--primary)' : 'var(--danger)' }}>{fmt(income - expense)}</div></div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Record ID</th><th>Type</th><th>Category</th><th>Amount</th><th>Description</th><th>Date</th><th>Source</th><th></th></tr></thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No records found</td></tr>
              ) : records.map(r => (
                <tr key={r._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{r.record_id}</td>
                  <td><span className={`badge ${r.type === 'Income' ? 'badge-green' : 'badge-red'}`}>{r.type}</span></td>
                  <td>{r.category}</td>
                  <td style={{ fontWeight: 600, color: r.type === 'Income' ? 'var(--primary)' : 'var(--danger)' }}>{fmt(r.amount)}</td>
                  <td style={{ fontSize: 12 }}>{r.description || '—'}</td>
                  <td>{new Date(r.record_date).toLocaleDateString()}</td>
                  <td style={{ fontSize: 11 }}>{r.source_sale_id ? 'Auto (Sale)' : 'Manual'}</td>
                  <td>
                    {!r.source_sale_id && <button className="btn-icon" onClick={() => remove(r._id)} style={{ color: 'var(--danger)' }}><Trash2 size={14}/></button>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="Add Financial Record" onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Type *</label>
                <select className="form-control" name="type" value={form.type} onChange={handle}>
                  <option>Income</option><option>Expense</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <input className="form-control" name="category" value={form.category} onChange={handle} placeholder="Operational, Inputs, etc." required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Amount (FCFA) *</label>
                <input className="form-control" type="number" min="0" name="amount" value={form.amount} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-control" type="date" name="record_date" value={form.record_date} onChange={handle} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-control" name="description" value={form.description} onChange={handle} rows={2} style={{ resize: 'vertical' }} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Add Record</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
