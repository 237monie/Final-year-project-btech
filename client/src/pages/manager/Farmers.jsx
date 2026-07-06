import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getFarmers, createFarmer, updateFarmer } from '../../api/farmers';
import { Search, Plus, Pencil, Eye } from 'lucide-react';

const STATUS_BADGE = { Active: 'badge-green', Inactive: 'badge-grey', Suspended: 'badge-red' };

const emptyForm = { full_name: '', phone: '', email: '', farm_name: '', farm_location: '', farm_size_ha: '', crop_types: '', farming_experience: '', status: 'Active' };

export default function ManagerFarmers() {
  const [farmers, setFarmers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detail, setDetail] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = (p = 1, q = search) => {
    getFarmers({ search: q, page: p, limit: 20 })
      .then(r => { const d = r.data.data; setFarmers(d.farmers); setTotal(d.total); setPages(d.pages); setPage(d.page); })
      .catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const doSearch = e => { e.preventDefault(); load(1, search); };

  const openCreate = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (f) => {
    setForm({ ...f, crop_types: f.crop_types?.join(', ') });
    setEditing(f); setModal(true);
  };

  const save = async e => {
    e.preventDefault();
    try {
      const payload = { ...form, crop_types: form.crop_types.split(',').map(s => s.trim()) };
      if (editing) await updateFarmer(editing._id, payload);
      else await createFarmer(payload);
      setModal(false);
      setMsg({ type: 'success', text: editing ? 'Farmer updated' : 'Farmer registered' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  return (
    <Layout title="Farmer Directory">
      <div className="page-header">
        <h1>Farmer Directory</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> Register Farmer</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="card" style={{ marginBottom: 16 }}>
        <form className="search-bar" onSubmit={doSearch}>
          <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
            <input className="form-control" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, phone, or village..." style={{ paddingLeft: 36 }} />
            <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}/>
          </div>
          <button type="submit" className="btn btn-primary">Search</button>
          <span style={{ fontSize: 13, color: 'var(--text-muted)', alignSelf: 'center' }}>{total} farmers</span>
        </form>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Farm</th><th>Location</th><th>Crops</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {farmers.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No farmers found</td></tr>
              ) : farmers.map(f => (
                <tr key={f._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{f.farmer_id}</td>
                  <td style={{ fontWeight: 500 }}>{f.full_name}</td>
                  <td>{f.phone}</td>
                  <td>{f.farm_name}</td>
                  <td>{f.farm_location}</td>
                  <td style={{ fontSize: 12, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis' }}>{f.crop_types?.join(', ')}</td>
                  <td><span className={`badge ${STATUS_BADGE[f.status]}`}>{f.status}</span></td>
                  <td style={{ display: 'flex', gap: 4 }}>
                    <button className="btn-icon" title="Edit" onClick={() => openEdit(f)}><Pencil size={15}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {pages > 1 && (
          <div className="pagination">
            <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => load(page - 1)}>Prev</button>
            <span style={{ fontSize: 13 }}>{page} / {pages}</span>
            <button className="btn btn-secondary btn-sm" disabled={page >= pages} onClick={() => load(page + 1)}>Next</button>
          </div>
        )}
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Farmer' : 'Register Farmer'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" name="full_name" value={form.full_name} onChange={handle} required /></div>
              <div className="form-group"><label className="form-label">Phone *</label><input className="form-control" name="phone" value={form.phone} onChange={handle} required /></div>
            </div>
            <div className="form-group"><label className="form-label">Email</label><input className="form-control" type="email" name="email" value={form.email} onChange={handle} /></div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Farm Name *</label><input className="form-control" name="farm_name" value={form.farm_name} onChange={handle} required /></div>
              <div className="form-group"><label className="form-label">Farm Location *</label><input className="form-control" name="farm_location" value={form.farm_location} onChange={handle} required /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Farm Size (ha) *</label><input className="form-control" type="number" step="0.1" min="0.1" name="farm_size_ha" value={form.farm_size_ha} onChange={handle} required /></div>
              <div className="form-group"><label className="form-label">Experience (years)</label><input className="form-control" type="number" min="0" name="farming_experience" value={form.farming_experience} onChange={handle} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Crop Types * (comma sep.)</label><input className="form-control" name="crop_types" value={form.crop_types} onChange={handle} required /></div>
              <div className="form-group"><label className="form-label">Status</label><select className="form-control" name="status" value={form.status} onChange={handle}><option>Active</option><option>Inactive</option><option>Suspended</option></select></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Register'}</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
