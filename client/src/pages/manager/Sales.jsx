import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { getSales } from '../../api/sales';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();
const STATUS_BADGE = { Paid: 'badge-green', Pending: 'badge-orange', Overdue: 'badge-red' };

export default function ManagerSales() {
  const [sales, setSales] = useState([]);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  const load = () => getSales({ from: from || undefined, to: to || undefined }).then(r => setSales(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const totalRevenue = sales.filter(s => s.payment_status === 'Paid').reduce((s, r) => s + r.total_amount, 0);

  return (
    <Layout title="Sales Overview">
      <div className="page-header">
        <h1>Sales Overview</h1>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div><label className="form-label">From</label><input className="form-control" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
          <div><label className="form-label">To</label><input className="form-control" type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
          <button className="btn btn-primary" onClick={load}>Filter</button>
          <button className="btn btn-secondary" onClick={() => { setFrom(''); setTo(''); setTimeout(load, 0); }}>Clear</button>
        </div>
      </div>

      <div className="grid grid-3" style={{ marginBottom: 20 }}>
        <div className="stat-card"><div className="stat-label">Total Sales</div><div className="stat-value">{sales.length}</div></div>
        <div className="stat-card secondary"><div className="stat-label">Total Revenue (Paid)</div><div className="stat-value" style={{ fontSize: 20 }}>{fmt(totalRevenue)}</div></div>
        <div className="stat-card warning"><div className="stat-label">Pending / Overdue</div><div className="stat-value">{sales.filter(s=>s.payment_status!=='Paid').length}</div></div>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Sale ID</th><th>Produce</th><th>Farmer</th><th>Buyer</th><th>Qty (kg)</th><th>Unit Price</th><th>Total</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
            <tbody>
              {sales.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No sales found</td></tr>
              ) : sales.map(s => (
                <tr key={s._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{s.sale_id}</td>
                  <td>{s.produce_id?.product_name}</td>
                  <td>{s.farmer_id?.full_name}</td>
                  <td>{s.buyer_name}</td>
                  <td>{s.quantity_sold}</td>
                  <td>{fmt(s.unit_price)}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(s.total_amount)}</td>
                  <td>{s.payment_method}</td>
                  <td><span className={`badge ${STATUS_BADGE[s.payment_status]}`}>{s.payment_status}</span></td>
                  <td>{new Date(s.sale_date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
