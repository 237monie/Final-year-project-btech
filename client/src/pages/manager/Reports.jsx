import { useState } from 'react';
import Layout from '../../components/Layout';
import Alert from '../../components/Alert';
import { getReport, getReportHistory } from '../../api/reports';
import { Printer, FileText } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const REPORT_TYPES = ['Member', 'Farmer', 'Produce', 'Inventory', 'Sales', 'Loan', 'Financial'];
const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();

export default function ManagerReports() {
  const { user } = useAuth();
  const [type, setType] = useState('Sales');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const generate = async () => {
    setLoading(true);
    try {
      const res = await getReport(type, { from: from || undefined, to: to || undefined });
      setReport(res.data.data);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error generating report' });
    } finally { setLoading(false); }
  };

  const print = () => window.print();

  const renderTable = () => {
    if (!report) return null;
    const { type: t, data } = report;

    if (t === 'Member' || t === 'Farmer') {
      return (
        <table>
          <thead><tr><th>ID</th><th>Name</th><th>Phone</th><th>Farm</th><th>Location</th><th>Size (ha)</th><th>Crops</th><th>Status</th><th>Joined</th></tr></thead>
          <tbody>{data.map(f => <tr key={f._id}><td>{f.farmer_id}</td><td>{f.full_name}</td><td>{f.phone}</td><td>{f.farm_name}</td><td>{f.farm_location}</td><td>{f.farm_size_ha}</td><td>{f.crop_types?.join(', ')}</td><td>{f.status}</td><td>{new Date(f.join_date).toLocaleDateString()}</td></tr>)}</tbody>
        </table>
      );
    }
    if (t === 'Sales') {
      return (
        <table>
          <thead><tr><th>Sale ID</th><th>Produce</th><th>Buyer</th><th>Qty</th><th>Unit Price</th><th>Total</th><th>Method</th><th>Status</th><th>Date</th></tr></thead>
          <tbody>{data.map(s => <tr key={s._id}><td>{s.sale_id}</td><td>{s.produce_id?.product_name}</td><td>{s.buyer_name}</td><td>{s.quantity_sold}kg</td><td>{fmt(s.unit_price)}</td><td>{fmt(s.total_amount)}</td><td>{s.payment_method}</td><td>{s.payment_status}</td><td>{new Date(s.sale_date).toLocaleDateString()}</td></tr>)}</tbody>
        </table>
      );
    }
    if (t === 'Loan') {
      return (
        <table>
          <thead><tr><th>Loan ID</th><th>Farmer</th><th>Amount</th><th>Interest</th><th>Total Repayable</th><th>Balance</th><th>Status</th><th>Due Date</th></tr></thead>
          <tbody>{data.map(l => <tr key={l._id}><td>{l.loan_id}</td><td>{l.farmer_id?.full_name}</td><td>{fmt(l.loan_amount)}</td><td>{l.interest_rate}%</td><td>{fmt(l.total_repayable)}</td><td>{fmt(l.balance)}</td><td>{l.status}</td><td>{l.due_date ? new Date(l.due_date).toLocaleDateString() : '—'}</td></tr>)}</tbody>
        </table>
      );
    }
    if (t === 'Financial') {
      const income = data.filter(r => r.type === 'Income').reduce((s, r) => s + r.amount, 0);
      const expense = data.filter(r => r.type === 'Expense').reduce((s, r) => s + r.amount, 0);
      return (
        <>
          <div style={{ display: 'flex', gap: 16, marginBottom: 16 }}>
            <div className="stat-card"><div className="stat-label">Total Income</div><div className="stat-value" style={{ color: 'var(--primary)', fontSize: 18 }}>{fmt(income)}</div></div>
            <div className="stat-card danger"><div className="stat-label">Total Expenses</div><div className="stat-value" style={{ fontSize: 18 }}>{fmt(expense)}</div></div>
            <div className="stat-card info"><div className="stat-label">Net Balance</div><div className="stat-value" style={{ fontSize: 18 }}>{fmt(income - expense)}</div></div>
          </div>
          <table>
            <thead><tr><th>ID</th><th>Type</th><th>Category</th><th>Amount</th><th>Description</th><th>Date</th></tr></thead>
            <tbody>{data.map(r => <tr key={r._id}><td>{r.record_id}</td><td>{r.type}</td><td>{r.category}</td><td>{fmt(r.amount)}</td><td>{r.description || '—'}</td><td>{new Date(r.record_date).toLocaleDateString()}</td></tr>)}</tbody>
          </table>
        </>
      );
    }
    if (t === 'Produce') {
      return (
        <table>
          <thead><tr><th>ID</th><th>Product</th><th>Category</th><th>Farmer</th><th>Qty</th><th>Price</th><th>Grade</th><th>Status</th><th>Harvest</th></tr></thead>
          <tbody>{data.map(p => <tr key={p._id}><td>{p.produce_id}</td><td>{p.product_name}</td><td>{p.category}</td><td>{p.farmer_id?.full_name}</td><td>{p.quantity_kg}kg</td><td>{fmt(p.unit_price)}</td><td>{p.quality_grade}</td><td>{p.status}</td><td>{new Date(p.harvest_date).toLocaleDateString()}</td></tr>)}</tbody>
        </table>
      );
    }
    if (t === 'Inventory') {
      return (
        <table>
          <thead><tr><th>ID</th><th>Produce</th><th>Farmer</th><th>Stock</th><th>Min</th><th>Storage</th><th>Condition</th></tr></thead>
          <tbody>{data.map(i => <tr key={i._id}><td>{i.inventory_id}</td><td>{i.produce_id?.product_name}</td><td>{i.produce_id?.farmer_id?.full_name}</td><td>{i.stock_quantity}kg</td><td>{i.minimum_stock}kg</td><td>{i.storage_location || '—'}</td><td>{i.condition}</td></tr>)}</tbody>
        </table>
      );
    }
    return <p>No data</p>;
  };

  return (
    <Layout title="Reports">
      <div className="page-header no-print">
        <h1>Reports & Analytics</h1>
        {report && <button className="btn btn-secondary" onClick={print}><Printer size={16}/> Print Report</button>}
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div className="card no-print" style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div>
            <label className="form-label">Report Type</label>
            <select className="form-control" value={type} onChange={e => setType(e.target.value)}>
              {REPORT_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div><label className="form-label">From</label><input className="form-control" type="date" value={from} onChange={e => setFrom(e.target.value)} /></div>
          <div><label className="form-label">To</label><input className="form-control" type="date" value={to} onChange={e => setTo(e.target.value)} /></div>
          <button className="btn btn-primary" onClick={generate} disabled={loading}>{loading ? 'Generating...' : 'Generate Report'}</button>
        </div>
      </div>

      {report && (
        <div className="card" id="printable-report">
          <div style={{ textAlign: 'center', marginBottom: 24, borderBottom: '2px solid var(--primary)', paddingBottom: 16 }}>
            <h2 style={{ color: 'var(--primary)', fontSize: 22, fontWeight: 800 }}>🌱 AgriCoop Cooperative</h2>
            <p style={{ color: 'var(--text-muted)' }}>Buea Municipality, Cameroon</p>
            <h3 style={{ marginTop: 12, fontSize: 18 }}>{type} Report</h3>
            {(from || to) && <p style={{ fontSize: 13 }}>Period: {from || 'Beginning'} — {to || 'Present'}</p>}
            <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Generated by: {user?.full_name} · {new Date().toLocaleString()}</p>
          </div>
          <div style={{ marginBottom: 8 }}>
            <strong>{report.data?.length || 0} records</strong>
          </div>
          <div className="table-wrapper">{renderTable()}</div>
        </div>
      )}
    </Layout>
  );
}
