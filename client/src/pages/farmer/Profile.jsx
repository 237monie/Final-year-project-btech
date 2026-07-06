import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Alert from '../../components/Alert';
import { getMyProfile, updateMyProfile } from '../../api/farmers';

export default function FarmerProfile() {
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getMyProfile().then(r => {
    const p = r.data.data;
    setProfile(p);
    setForm({ farm_name: p.farm_name, farm_location: p.farm_location, farm_size_ha: p.farm_size_ha, crop_types: p.crop_types?.join(', '), farming_experience: p.farming_experience || '' });
  }).catch(() => {});

  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const save = async e => {
    e.preventDefault();
    try {
      await updateMyProfile(form);
      setEditing(false);
      setMsg({ type: 'success', text: 'Profile updated successfully' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error updating profile' });
    }
  };

  if (!profile) return <Layout title="My Profile"><div className="spinner" /></Layout>;

  return (
    <Layout title="My Profile">
      <div className="page-header">
        <h1>My Farm Profile</h1>
        {!editing && <button className="btn btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>}
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="grid grid-2">
        <div className="card">
          <p className="card-title">Account Info</p>
          <table style={{ width: '100%' }}>
            <tbody>
              {[['Member ID', profile.farmer_id], ['Full Name', profile.full_name], ['Email', profile.email], ['Phone', profile.phone], ['Join Date', new Date(profile.join_date).toLocaleDateString()], ['Status', profile.status]].map(([k, v]) => (
                <tr key={k}><td style={{ color: 'var(--text-muted)', padding: '6px 0', fontSize: 13, width: 140 }}>{k}</td><td style={{ fontWeight: 500, fontSize: 13 }}>{v}</td></tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card">
          <p className="card-title">Farm Details</p>
          {editing ? (
            <form onSubmit={save}>
              <div className="form-group">
                <label className="form-label">Farm Name</label>
                <input className="form-control" name="farm_name" value={form.farm_name} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Farm Location</label>
                <input className="form-control" name="farm_location" value={form.farm_location} onChange={handle} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Farm Size (ha)</label>
                  <input className="form-control" type="number" step="0.1" name="farm_size_ha" value={form.farm_size_ha} onChange={handle} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience (years)</label>
                  <input className="form-control" type="number" min="0" name="farming_experience" value={form.farming_experience} onChange={handle} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Crop Types (comma separated)</label>
                <input className="form-control" name="crop_types" value={form.crop_types} onChange={handle} />
              </div>
              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditing(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Changes</button>
              </div>
            </form>
          ) : (
            <table style={{ width: '100%' }}>
              <tbody>
                {[['Farm Name', profile.farm_name], ['Location', profile.farm_location], ['Farm Size', `${profile.farm_size_ha} hectares`], ['Experience', profile.farming_experience ? `${profile.farming_experience} years` : '—'], ['Crop Types', profile.crop_types?.join(', ')]].map(([k, v]) => (
                  <tr key={k}><td style={{ color: 'var(--text-muted)', padding: '6px 0', fontSize: 13, width: 140 }}>{k}</td><td style={{ fontWeight: 500, fontSize: 13 }}>{v}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
