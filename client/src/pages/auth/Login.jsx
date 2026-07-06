import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { login as apiLogin } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

const ROLE_HOME = { Admin: '/admin', Manager: '/manager', Farmer: '/farmer', Viewer: '/viewer' };

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email_or_username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiLogin(form);
      const user = res.data.data.user;
      login(user);
      navigate(ROLE_HOME[user.role] || '/');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <h1>🌱 AgriCoop</h1>
          <p>Agricultural Cooperative Management System</p>
          <p style={{ fontSize: 12, marginTop: 2 }}>Buea Municipality, Cameroon</p>
        </div>
        <Alert type="error" message={error} onClose={() => setError('')} />
        <form onSubmit={submit}>
          <div className="form-group">
            <label className="form-label">Email or Username</label>
            <input className="form-control" name="email_or_username" value={form.email_or_username}
              onChange={handle} placeholder="Enter email or username" required />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-control" type="password" name="password" value={form.password}
              onChange={handle} placeholder="Enter password" required />
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
        <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
          <div style={{ marginBottom: 8 }}>
            Farmer? <Link to="/register/farmer">Register here</Link>
          </div>
          <div>
            Want to browse products? <Link to="/register/viewer">Sign up as Viewer</Link>
          </div>
          <div style={{ marginTop: 8 }}>
            <Link to="/landing">View Public Catalog</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
