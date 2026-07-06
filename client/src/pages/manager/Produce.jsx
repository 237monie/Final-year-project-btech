import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { getProduce } from '../../api/produce';

const fmt = n => 'FCFA ' + Number(n).toLocaleString();
const STATUS_BADGE = { Available: 'badge-green', Sold: 'badge-grey', Expired: 'badge-red', Damaged: 'badge-orange' };

export default function ManagerProduce() {
  const [produce, setProduce] = useState([]);

  useEffect(() => { getProduce().then(r => setProduce(r.data.data)).catch(() => {}); }, []);

  return (
    <Layout title="Produce Overview">
      <div className="page-header">
        <h1>Produce Overview</h1>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{produce.length} total listings</span>
      </div>

      <div className="grid grid-4" style={{ marginBottom: 20 }}>
        {['Available','Sold','Expired','Damaged'].map(s => (
          <div key={s} className="stat-card"><div className="stat-label">{s}</div><div className="stat-value">{produce.filter(p=>p.status===s).length}</div></div>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>ID</th><th>Product</th><th>Category</th><th>Farmer</th><th>Farm</th><th>Qty (kg)</th><th>Price/kg</th><th>Grade</th><th>Status</th><th>Harvest</th></tr></thead>
            <tbody>
              {produce.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No produce listed</td></tr>
              ) : produce.map(p => (
                <tr key={p._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{p.produce_id}</td>
                  <td style={{ fontWeight: 500 }}>{p.product_name}</td>
                  <td>{p.category}</td>
                  <td>{p.farmer_id?.full_name}</td>
                  <td>{p.farmer_id?.farm_name}</td>
                  <td>{p.quantity_kg}</td>
                  <td>{fmt(p.unit_price)}</td>
                  <td><span className="badge badge-blue">{p.quality_grade}</span></td>
                  <td><span className={`badge ${STATUS_BADGE[p.status]}`}>{p.status}</span></td>
                  <td>{new Date(p.harvest_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
