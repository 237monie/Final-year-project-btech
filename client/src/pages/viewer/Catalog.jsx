import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { getCatalog } from '../../api/produce';
import { Search } from 'lucide-react';

const fmt = n => Number(n).toLocaleString();
const GRADE_BADGE = { A: 'badge-green', B: 'badge-blue', C: 'badge-orange', D: 'badge-grey' };

export default function ViewerCatalog() {
  const [produce, setProduce] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await getCatalog({ search, category, location });
      setProduce(res.data.data || []);
    } catch { setProduce([]); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const categories = [...new Set(produce.map(p => p.category))];
  const EMOJI = { Vegetables: '🥬', Fruits: '🍌', Grains: '🌾', Spices: '🌶', Legumes: '🫘', Roots: '🥔' };

  return (
    <Layout title="Product Catalog">
      <div className="page-header">
        <h1>Product Catalog</h1>
        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{produce.length} items available</span>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Search Produce</label>
            <div style={{ position: 'relative' }}>
              <input className="form-control" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search by name..." onKeyDown={e => e.key === 'Enter' && load()}
                style={{ paddingLeft: 36 }} />
              <Search size={15} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}/>
            </div>
          </div>
          <div>
            <label className="form-label">Category</label>
            <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="form-label">Location</label>
            <input className="form-control" value={location} onChange={e => setLocation(e.target.value)} placeholder="Filter by location..." />
          </div>
          <button className="btn btn-primary" onClick={load}>Search</button>
        </div>
      </div>

      {loading ? <div className="spinner" /> :
       produce.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize: 48 }}>🌾</p>
          <p>No produce matches your search.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 16 }}>
          {produce.map(p => (
            <div key={p._id} className="card" style={{ padding: 0, overflow: 'hidden', cursor: 'pointer' }} onClick={() => setSelected(p)}>
              <div style={{ background: 'var(--primary-pale)', padding: '24px', textAlign: 'center', fontSize: 40 }}>
                {EMOJI[p.category] || '🌾'}
                <div style={{ marginTop: 8 }}>
                  <span className={`badge ${GRADE_BADGE[p.quality_grade]}`}>Grade {p.quality_grade}</span>
                </div>
              </div>
              <div style={{ padding: 16 }}>
                <h4 style={{ fontWeight: 600, marginBottom: 2 }}>{p.product_name}</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: 12, marginBottom: 10 }}>{p.category} · {p.farmer_id?.farm_location}</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: 15 }}>FCFA {fmt(p.unit_price)}/kg</span>
                  <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.quantity_kg}kg avail.</span>
                </div>
                <div style={{ marginTop: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                  {p.farmer_id?.farm_name}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{selected.product_name}</h3>
              <button className="btn-icon" onClick={() => setSelected(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                {[['Category', selected.category], ['Grade', selected.quality_grade], ['Price', `FCFA ${fmt(selected.unit_price)}/kg`], ['Available', `${selected.quantity_kg} kg`], ['Harvest Date', new Date(selected.harvest_date).toLocaleDateString()], ['Expiry', selected.expiry_date ? new Date(selected.expiry_date).toLocaleDateString() : '—']].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>{k}</div>
                    <div style={{ fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
              <div className="alert alert-info">
                <strong>Farmer/Seller Info</strong><br/>
                {selected.farmer_id?.full_name} — {selected.farmer_id?.farm_name}<br/>
                Location: {selected.farmer_id?.farm_location}<br/>
                Contact: {selected.farmer_id?.phone}<br/>
                {selected.farmer_id?.email && <>Email: {selected.farmer_id?.email}</>}
              </div>
              <div className="alert alert-warning" style={{ marginTop: 8 }}>
                This catalog is for viewing only. Contact the farmer directly to arrange purchase.
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
