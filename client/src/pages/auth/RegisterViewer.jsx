import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerViewer } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

export default function RegisterViewer() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ full_name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await registerViewer(form);
      login(res.data.data.user);
      navigate('/viewer');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>🌱 AgriCoop</h1>
          <p>Viewer Registration — Browse our product catalog</p>
        </div>
        <Alert type="error" message={error} onClose={() => setError('')} />
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input className="form-control" name="full_name" value={form.full_name} onChange={handle} required />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input className="form-control" type="email" name="email" value={form.email} onChange={handle} required />
          </div>
          <div className="form-group">
            <label className="form-label">Phone</label>
            <input className="form-control" name="phone" value={form.phone} onChange={handle} />
          </div>
          <div className="form-group">
            <label className="form-label">Password * (min 6 chars)</label>
            <input className="form-control" type="password" name="password" value={form.password} onChange={handle} required minLength={6} />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Registering...' : 'Create Viewer Account'}
          </button>
        </form>
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
          Already have an account? <Link to="/login">Login</Link>
          {' · '}
          <Link to="/landing">Public Catalog</Link>
        </div>
      </div>
    </div>
  );
}
