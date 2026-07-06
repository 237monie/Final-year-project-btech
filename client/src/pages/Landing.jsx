import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getCatalog } from '../api/produce';

const fmt = n => Number(n).toLocaleString();

export default function Landing() {
  const [produce, setProduce] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCatalog({ search, category });
      setProduce(res.data.data || []);
    } catch { setProduce([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const categories = [...new Set(produce.map(p => p.category))];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <header style={{ background: 'var(--primary)', color: 'white', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800 }}>🌱 AgriCoop</h1>
          <p style={{ fontSize: 13, opacity: 0.85 }}>Agricultural Cooperative — Buea Municipality, Cameroon</p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <Link to="/login" className="btn btn-secondary" style={{ fontSize: 13 }}>Login</Link>
          <Link to="/register/farmer" className="btn" style={{ background: 'white', color: 'var(--primary)', fontSize: 13 }}>Join as Farmer</Link>
          <Link to="/register/viewer" className="btn" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', fontSize: 13 }}>Browse as Viewer</Link>
          <Link to="/login" className="btn" style={{ background: 'rgba(0,0,0,0.3)', color: 'white', fontSize: 13, border: '1px solid rgba(255,255,255,0.3)' }}>Admin Login</Link>
        </div>
      </header>

      <div style={{ background: 'var(--primary-dark)', padding: '32px', textAlign: 'center', color: 'white' }}>
        <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Fresh Produce from Local Farmers</h2>
        <p style={{ opacity: 0.9, marginBottom: 20 }}>Browse available produce directly from cooperative members in Buea Municipality</p>
        <div style={{ display: 'flex', gap: 10, maxWidth: 600, margin: '0 auto', justifyContent: 'center', flexWrap: 'wrap' }}>
          <input
            className="form-control"
            placeholder="Search produce..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 200, maxWidth: 300 }}
          />
          <select className="form-control" value={category} onChange={e => setCategory(e.target.value)} style={{ maxWidth: 200 }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className="btn btn-primary" onClick={load}>Search</button>
        </div>
      </div>

      <div style={{ padding: '32px', maxWidth: 1200, margin: '0 auto' }}>
        <h3 style={{ marginBottom: 20, color: 'var(--text)' }}>
          Available Produce {!loading && `(${produce.length} items)`}
        </h3>

        {loading ? <div className="spinner" /> :
         produce.length === 0 ? (
          <div className="empty-state">
            <p style={{ fontSize: 48 }}>🌾</p>
            <p>No produce available at the moment</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
            {produce.map(p => (
              <div key={p._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <div style={{ background: 'var(--primary-pale)', padding: '20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 40 }}>
                    {p.category === 'Vegetables' ? '🥬' : p.category === 'Fruits' ? '🍌' : p.category === 'Spices' ? '🌶' : '🌾'}
                  </div>
                  <span className="badge badge-green" style={{ marginTop: 8 }}>{p.quality_grade} Grade</span>
                </div>
                <div style={{ padding: 16 }}>
                  <h4 style={{ fontWeight: 600, marginBottom: 4 }}>{p.product_name}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 8 }}>{p.category}</p>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 16 }}>
                      FCFA {fmt(p.unit_price)}/kg
                    </span>
                    <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{p.quantity_kg}kg available</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                    <div>Farm: {p.farmer_id?.farm_name}</div>
                    <div>Location: {p.farmer_id?.farm_location}</div>
                    <div>Contact: {p.farmer_id?.phone}</div>
                    {p.expiry_date && <div>Best before: {new Date(p.expiry_date).toLocaleDateString()}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer style={{ background: 'var(--primary)', color: 'white', padding: '24px 32px', textAlign: 'center', marginTop: 40 }}>
        <p>© 2024 AgriCoop — Agricultural Cooperative Management System, Buea Municipality, Cameroon</p>
        <p style={{ opacity: 0.7, fontSize: 12, marginTop: 4 }}>Powered by MERN Stack</p>
      </footer>
    </div>
  );
}
