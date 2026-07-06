import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getPlots, createPlot, updatePlot, deletePlot } from '../../api/plots';
import { Plus, Pencil, Trash2, Map } from 'lucide-react';

const STATUS_BADGE = { 'Available': 'badge-green', 'In Use': 'badge-blue', 'Fallow': 'badge-grey' };

const emptyForm = { plot_name: '', location: '', size_ha: '', soil_type: '', current_crop: '', status: 'Available' };

export default function FarmerPlots() {
  const [plots, setPlots] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getPlots().then(r => setPlots(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const openCreate = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (p) => { setForm({ ...p }); setEditing(p); setModal(true); };

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    try {
      if (editing) await updatePlot(editing._id, form);
      else await createPlot(form);
      setModal(false);
      setMsg({ type: 'success', text: editing ? 'Plot updated' : 'Plot created' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error saving plot' });
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this plot?')) return;
    try { await deletePlot(id); load(); setMsg({ type: 'success', text: 'Plot deleted' }); }
    catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  return (
    <Layout title="My Land & Plots">
      <div className="page-header">
        <h1>My Land & Plots</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> Add Plot</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="grid grid-3" style={{ marginBottom: 24 }}>
        <div className="stat-card"><div className="stat-label">Total Plots</div><div className="stat-value">{plots.length}</div></div>
        <div className="stat-card info"><div className="stat-label">In Use</div><div className="stat-value">{plots.filter(p=>p.status==='In Use').length}</div></div>
        <div className="stat-card"><div className="stat-label">Total Area</div><div className="stat-value">{plots.reduce((s,p)=>s+p.size_ha,0).toFixed(1)} ha</div></div>
      </div>

      {plots.length === 0 ? (
        <div className="empty-state"><Map size={48}/><p>No plots registered yet. Add your first plot.</p></div>
      ) : (
        <div className="grid grid-2">
          {plots.map(p => (
            <div key={p._id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <h3 style={{ fontWeight: 600 }}>{p.plot_name}</h3>
                  <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{p.location}</p>
                </div>
                <span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13, marginBottom: 12 }}>
                <div><span style={{ color: 'var(--text-muted)' }}>Size:</span> {p.size_ha} ha</div>
                <div><span style={{ color: 'var(--text-muted)' }}>Crop:</span> {p.current_crop || '—'}</div>
                <div><span style={{ color: 'var(--text-muted)' }}>Soil:</span> {p.soil_type || '—'}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}><Pencil size={13}/> Edit</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(p._id)}><Trash2 size={13}/> Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={editing ? 'Edit Plot' : 'Add Plot'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Plot Name *</label>
                <input className="form-control" name="plot_name" value={form.plot_name} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Location *</label>
                <input className="form-control" name="location" value={form.location} onChange={handle} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Size (ha) *</label>
                <input className="form-control" type="number" step="0.01" min="0.01" name="size_ha" value={form.size_ha} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select className="form-control" name="status" value={form.status} onChange={handle}>
                  <option>Available</option><option>In Use</option><option>Fallow</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Current Crop</label>
                <input className="form-control" name="current_crop" value={form.current_crop} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Soil Type</label>
                <input className="form-control" name="soil_type" value={form.soil_type} onChange={handle} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'} Plot</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
