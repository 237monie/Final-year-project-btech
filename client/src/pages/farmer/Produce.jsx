import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getProduce, createProduce, updateProduce, deleteProduce } from '../../api/produce';
import { getPlots } from '../../api/plots';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const fmt = n => 'FCFA ' + Number(n).toLocaleString();
const STATUS_BADGE = { Available: 'badge-green', Sold: 'badge-grey', Expired: 'badge-red', Damaged: 'badge-orange' };
const GRADE_BADGE = { A: 'badge-green', B: 'badge-blue', C: 'badge-orange', D: 'badge-red' };

const emptyForm = {
  product_name: '', category: '', harvest_date: '', quantity_kg: '', unit_price: '',
  quality_grade: 'A', expiry_date: '', plot_id: '', minimum_stock: '10', storage_location: ''
};

export default function FarmerProduce() {
  const [produce, setProduce] = useState([]);
  const [plots, setPlots] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => {
    getProduce().then(r => setProduce(r.data.data)).catch(() => {});
    getPlots().then(r => setPlots(r.data.data)).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openCreate = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (p) => {
    setForm({
      ...p,
      harvest_date: p.harvest_date?.split('T')[0],
      expiry_date: p.expiry_date?.split('T')[0] || '',
      plot_id: p.plot_id?._id || ''
    });
    setEditing(p); setModal(true);
  };

  const save = async e => {
    e.preventDefault();
    try {
      if (editing) await updateProduce(editing._id, form);
      else await createProduce(form);
      setModal(false);
      setMsg({ type: 'success', text: editing ? 'Produce updated' : 'Produce listed successfully!' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error saving produce' });
    }
  };

  const remove = async (id) => {
    if (!confirm('Remove this produce listing?')) return;
    try { await deleteProduce(id); load(); setMsg({ type: 'success', text: 'Produce removed' }); }
    catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  return (
    <Layout title="My Produce">
      <div className="page-header">
        <h1>My Produce</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> List Produce</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />
      {msg.type === 'success' && produce.length > 0 && (
        <div className="alert alert-info" style={{ marginBottom: 16, fontSize: 13 }}>
          Listed produce appears in the public catalog automatically.
        </div>
      )}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Produce</th><th>Category</th><th>Qty (kg)</th><th>Unit Price</th><th>Grade</th><th>Status</th><th>Harvest Date</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {produce.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No produce listed yet. Click "List Produce" to start.</td></tr>
              ) : produce.map(p => (
                <tr key={p._id}>
                  <td style={{ fontWeight: 500 }}>{p.product_name}</td>
                  <td>{p.category}</td>
                  <td>{p.quantity_kg}</td>
                  <td>{fmt(p.unit_price)}</td>
                  <td><span className={`badge ${GRADE_BADGE[p.quality_grade]}`}>{p.quality_grade}</span></td>
                  <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
                  <td>{new Date(p.harvest_date).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-icon" onClick={() => openEdit(p)}><Pencil size={15}/></button>
                    <button className="btn-icon" onClick={() => remove(p._id)} style={{ color: 'var(--danger)' }}><Trash2 size={15}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Produce' : 'List New Produce'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Product Name *</label>
                <input className="form-control" name="product_name" value={form.product_name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Category *</label>
                <input className="form-control" name="category" value={form.category} onChange={handle} placeholder="Vegetables, Fruits, Grains..." required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quantity (kg) *</label>
                <input className="form-control" type="number" step="0.1" min="0" name="quantity_kg" value={form.quantity_kg} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Unit Price (FCFA/kg) *</label>
                <input className="form-control" type="number" min="0" name="unit_price" value={form.unit_price} onChange={handle} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Harvest Date *</label>
                <input className="form-control" type="date" name="harvest_date" value={form.harvest_date} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Expiry Date</label>
                <input className="form-control" type="date" name="expiry_date" value={form.expiry_date} onChange={handle} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quality Grade *</label>
                <select className="form-control" name="quality_grade" value={form.quality_grade} onChange={handle}>
                  <option value="A">A — Premium</option>
                  <option value="B">B — Good</option>
                  <option value="C">C — Fair</option>
                  <option value="D">D — Poor</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Plot (optional)</label>
                <select className="form-control" name="plot_id" value={form.plot_id} onChange={handle}>
                  <option value="">— Select Plot —</option>
                  {plots.map(p => <option key={p._id} value={p._id}>{p.plot_name}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Min. Stock Alert (kg)</label>
                <input className="form-control" type="number" min="0" name="minimum_stock" value={form.minimum_stock} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Storage Location</label>
                <input className="form-control" name="storage_location" value={form.storage_location} onChange={handle} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'List Produce'}</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
