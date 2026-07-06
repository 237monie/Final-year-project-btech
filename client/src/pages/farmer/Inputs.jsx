import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getInputs, createInput, updateInput, deleteInput } from '../../api/inputs';
import { Plus, Pencil, Trash2 } from 'lucide-react';

const emptyForm = { input_name: '', category: 'Seed', quantity: '', unit: '', date_acquired: '' };

export default function FarmerInputs() {
  const [inputs, setInputs] = useState([]);
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getInputs().then(r => setInputs(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const openCreate = () => { setForm(emptyForm); setEditing(null); setModal(true); };
  const openEdit = (i) => { setForm({ ...i, date_acquired: i.date_acquired?.split('T')[0] }); setEditing(i); setModal(true); };

  const save = async e => {
    e.preventDefault();
    try {
      if (editing) await updateInput(editing._id, form);
      else await createInput(form);
      setModal(false);
      setMsg({ type: 'success', text: editing ? 'Input updated' : 'Input recorded' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this input?')) return;
    try { await deleteInput(id); load(); } catch {}
  };

  const CAT_BADGE = { Seed: 'badge-green', Fertilizer: 'badge-blue', Pesticide: 'badge-orange', Tool: 'badge-grey', Other: 'badge-grey' };

  return (
    <Layout title="My Farming Inputs">
      <div className="page-header">
        <h1>My Farming Inputs</h1>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={16}/> Add Input</button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Input Name</th><th>Category</th><th>Quantity</th><th>Unit</th><th>Date Acquired</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {inputs.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No inputs recorded yet</td></tr>
              ) : inputs.map(i => (
                <tr key={i._id}>
                  <td style={{ fontWeight: 500 }}>{i.input_name}</td>
                  <td><span className={`badge ${CAT_BADGE[i.category]}`}>{i.category}</span></td>
                  <td>{i.quantity}</td>
                  <td>{i.unit}</td>
                  <td>{new Date(i.date_acquired).toLocaleDateString()}</td>
                  <td style={{ display: 'flex', gap: 6 }}>
                    <button className="btn-icon" title="Edit" onClick={() => openEdit(i)}><Pencil size={15}/></button>
                    <button className="btn-icon" title="Delete" onClick={() => remove(i._id)} style={{ color: 'var(--danger)' }}><Trash2 size={15}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title={editing ? 'Edit Input' : 'Add Farming Input'} onClose={() => setModal(false)}>
          <form onSubmit={save}>
            <div className="form-group">
              <label className="form-label">Input Name *</label>
              <input className="form-control" name="input_name" value={form.input_name} onChange={handle} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select className="form-control" name="category" value={form.category} onChange={handle}>
                  {['Seed','Fertilizer','Pesticide','Tool','Other'].map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Date Acquired *</label>
                <input className="form-control" type="date" name="date_acquired" value={form.date_acquired} onChange={handle} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Quantity *</label>
                <input className="form-control" type="number" step="0.01" min="0" name="quantity" value={form.quantity} onChange={handle} required />
              </div>
              <div className="form-group">
                <label className="form-label">Unit *</label>
                <input className="form-control" name="unit" value={form.unit} onChange={handle} placeholder="kg, L, pcs..." required />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Add'} Input</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
