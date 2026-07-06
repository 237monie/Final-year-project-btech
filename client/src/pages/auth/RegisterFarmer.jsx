import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerFarmer } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

export default function RegisterFarmer() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', password: '',
    farm_name: '', farm_location: '', farm_size_ha: '', crop_types: '', farming_experience: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await registerFarmer(form);
      login(res.data.data.user);
      navigate('/farmer');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <h1>🌱 AgriCoop</h1>
          <p>Farmer Registration — Create your account & farm profile</p>
        </div>
        <Alert type="error" message={error} onClose={() => setError('')} />
        <form onSubmit={submit}>
          <p style={{ fontWeight: 600, marginBottom: 12, color: 'var(--primary)' }}>Account Details</p>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-control" name="full_name" value={form.full_name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input className="form-control" name="phone" value={form.phone} onChange={handle} required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input className="form-control" type="email" name="email" value={form.email} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password * (min 6 chars)</label>
              <input className="form-control" type="password" name="password" value={form.password} onChange={handle} required minLength={6} />
            </div>
          </div>

          <p style={{ fontWeight: 600, marginBottom: 12, marginTop: 4, color: 'var(--primary)' }}>Farm Profile</p>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Farm Name *</label>
              <input className="form-control" name="farm_name" value={form.farm_name} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Farm Location *</label>
              <input className="form-control" name="farm_location" value={form.farm_location} onChange={handle} placeholder="e.g. Buea Town, Buea" required />
            </div>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Farm Size (hectares) *</label>
              <input className="form-control" type="number" step="0.1" min="0.1" name="farm_size_ha" value={form.farm_size_ha} onChange={handle} required />
            </div>
            <div className="form-group">
              <label className="form-label">Years of Experience</label>
              <input className="form-control" type="number" min="0" name="farming_experience" value={form.farming_experience} onChange={handle} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Crop Types * (comma separated)</label>
            <input className="form-control" name="crop_types" value={form.crop_types} onChange={handle}
              placeholder="e.g. Tomatoes, Plantain, Cocoyam" required />
          </div>

          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
            {loading ? 'Registering...' : 'Create Farmer Account'}
          </button>
        </form>
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 13 }}>
          Already have an account? <Link to="/login">Login</Link>
        </div>
      </div>
    </div>
  );
}
