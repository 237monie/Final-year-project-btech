import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getUsers, createUser, updateUser, deactivateUser } from '../../api/users';
import { Plus, UserX } from 'lucide-react';

const STATUS_BADGE = { Active: 'badge-green', Inactive: 'badge-red' };
const ROLE_BADGE = { Admin: 'badge-red', Manager: 'badge-blue', Farmer: 'badge-green', Viewer: 'badge-grey' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '', role: 'Manager' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getUsers(roleFilter ? { role: roleFilter } : {}).then(r => setUsers(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, [roleFilter]);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    try {
      await createUser(form);
      setModal(false);
      setMsg({ type: 'success', text: 'Manager account created' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error creating user' });
    }
  };

  const deactivate = async (id, name) => {
    if (!confirm(`Deactivate ${name}?`)) return;
    try { await deactivateUser(id); load(); setMsg({ type: 'success', text: `${name} deactivated` }); }
    catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const activate = async (id) => {
    try { await updateUser(id, { status: 'Active' }); load(); setMsg({ type: 'success', text: 'User activated' }); }
    catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  return (
    <Layout title="User Management">
      <div className="page-header">
        <h1>User Management</h1>
        <button className="btn btn-primary" onClick={() => { setForm({ full_name: '', email: '', phone: '', password: '', role: 'Manager' }); setModal(true); }}>
          <Plus size={16}/> Create Manager
        </button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'Admin', 'Manager', 'Farmer', 'Viewer'].map(r => (
          <button key={r} className={`btn btn-sm ${roleFilter === r ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setRoleFilter(r)}>
            {r || 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Username</th><th>Full Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Created</th><th>Actions</th></tr></thead>
            <tbody>
              {users.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontFamily: 'monospace' }}>{u.username}</td>
                  <td style={{ fontWeight: 500 }}>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '—'}</td>
                  <td><span className={`badge ${ROLE_BADGE[u.role]}`}>{u.role}</span></td>
                  <td><span className={`badge ${STATUS_BADGE[u.status]}`}>{u.status}</span></td>
                  <td>{new Date(u.created_at).toLocaleDateString()}</td>
                  <td>
                    {u.role !== 'Admin' && (
                      u.status === 'Active'
                        ? <button className="btn-icon" title="Deactivate" style={{ color: 'var(--danger)' }} onClick={() => deactivate(u._id, u.full_name)}><UserX size={15}/></button>
                        : <button className="btn btn-sm btn-secondary" onClick={() => activate(u._id)}>Activate</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modal && (
        <Modal title="Create Manager Account" onClose={() => setModal(false)}>
          <div className="alert alert-info" style={{ marginBottom: 12, fontSize: 13 }}>
            Only Manager accounts can be created here. Farmers and Viewers self-register.
          </div>
          <form onSubmit={save}>
            <div className="form-group"><label className="form-label">Full Name *</label><input className="form-control" name="full_name" value={form.full_name} onChange={handle} required /></div>
            <div className="form-group"><label className="form-label">Email *</label><input className="form-control" type="email" name="email" value={form.email} onChange={handle} required /></div>
            <div className="form-group"><label className="form-label">Phone</label><input className="form-control" name="phone" value={form.phone} onChange={handle} /></div>
            <div className="form-group">
              <label className="form-label">Password * (min 6 chars)</label>
              <input className="form-control" type="password" name="password" value={form.password} onChange={handle} required minLength={6} />
            </div>
            <div className="form-group"><label className="form-label">Role</label><input className="form-control" value="Manager" disabled /></div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Create Account</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
