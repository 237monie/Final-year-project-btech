import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { getDashboard } from '../../api/dashboard';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();

export default function FarmerDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboard().then(r => setData(r.data.data)).catch(() => {});
  }, []);

  const k = data?.kpis || {};

  return (
    <Layout title="My Dashboard">
      <div className="page-header">
        <h1>My Dashboard</h1>
      </div>

      {data ? (
        <>
          <div className="grid grid-4" style={{ marginBottom: 24 }}>
            <StatCard label="My Produce Listed" value={k.totalProduce || 0} sub="Total listings" />
            <StatCard label="Available Stock" value={k.availableProduce || 0} sub="Currently for sale" variant="info" />
            <StatCard label="Total Revenue" value={fmt(k.totalRevenue)} sub="From paid sales" variant="secondary" />
            <StatCard label="Active Loans" value={k.activeLoans || 0} sub={`Balance: ${fmt(k.loanBalance)}`} variant="warning" />
          </div>
          {k.lowStockAlerts > 0 && (
            <div className="alert alert-warning">
              Low stock alert on {k.lowStockAlerts} produce item(s). Check <a href="/farmer/stock">My Stock</a>.
            </div>
          )}
          <div className="grid grid-3">
            <div className="card">
              <p className="card-title">Quick Actions</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <a href="/farmer/produce" className="btn btn-primary">+ List New Produce</a>
                <a href="/farmer/sales" className="btn btn-secondary">+ Record a Sale</a>
                <a href="/farmer/loans" className="btn btn-secondary">+ Apply for Loan</a>
                <a href="/farmer/plots" className="btn btn-secondary">+ Add a Plot</a>
              </div>
            </div>
            <div className="card">
              <p className="card-title">Sales Summary</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Total Sales</span><strong>{k.totalSales || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Total Revenue</span><strong style={{ color: 'var(--primary)' }}>{fmt(k.totalRevenue)}</strong>
              </div>
            </div>
            <div className="card">
              <p className="card-title">Loan Status</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span>Active Loans</span><strong>{k.activeLoans || 0}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Outstanding Balance</span><strong style={{ color: 'var(--warning)' }}>{fmt(k.loanBalance)}</strong>
              </div>
            </div>
          </div>
        </>
      ) : <div className="spinner" />}
    </Layout>
  );
}
