import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import StatCard from '../../components/StatCard';
import { MonthlySalesChart, LoanStatusChart, IncomeVsExpenseChart, ProduceByCategoryChart } from '../../components/Charts';
import { getDashboard } from '../../api/dashboard';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();

export default function AdminDashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    getDashboard().then(r => setData(r.data.data)).catch(() => {});
  }, []);

  const k = data?.kpis || {};
  const c = data?.charts || {};

  return (
    <Layout title="System Dashboard">
      <div className="page-header">
        <h1>System Dashboard</h1>
      </div>

      {data ? (
        <>
          <div className="grid grid-4" style={{ marginBottom: 16 }}>
            <StatCard label="Total Farmers" value={k.totalFarmers || 0} sub={`${k.activeFarmers || 0} active`} />
            <StatCard label="Total Users" value={k.totalUsers || 0} sub="All accounts" variant="info" />
            <StatCard label="Total Sales Value" value={fmt(k.totalSalesValue)} sub="All time" variant="secondary" />
            <StatCard label="Active Loans" value={k.activeLoans || 0} sub="Approved" variant="warning" />
          </div>
          <div className="grid grid-4" style={{ marginBottom: 24 }}>
            <StatCard label="Available Produce" value={k.availableProduce || 0} sub="In catalog" />
            <StatCard label="Net Balance" value={fmt(k.netBalance)} sub="Income − Expenses" variant={k.netBalance >= 0 ? '' : 'danger'} />
            <StatCard label="Low Stock Alerts" value={k.lowStockAlerts || 0} sub="Below threshold" variant="danger" />
          </div>

          {k.lowStockAlerts > 0 && (
            <div className="alert alert-warning" style={{ marginBottom: 20 }}>
              {k.lowStockAlerts} inventory item(s) are below minimum stock. <a href="/admin/inventory">View Inventory</a>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
            <div className="card"><p className="card-title">Monthly Sales (FCFA)</p><MonthlySalesChart data={c.monthlySales} /></div>
            <div className="card"><p className="card-title">Loan Status Breakdown</p><LoanStatusChart data={c.loanStatusBreakdown} /></div>
            <div className="card"><p className="card-title">Income vs Expense (FCFA)</p><IncomeVsExpenseChart data={c.incomeVsExpense} /></div>
            <div className="card"><p className="card-title">Produce by Category</p><ProduceByCategoryChart data={c.produceByCategory} /></div>
          </div>

          <div className="grid grid-3">
            <div className="card">
              <p className="card-title">Quick Actions</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <a href="/admin/users" className="btn btn-primary">Manage Users</a>
                <a href="/admin/farmers" className="btn btn-secondary">Farmer Directory</a>
                <a href="/admin/loans" className="btn btn-secondary">Review Loans</a>
                <a href="/admin/reports" className="btn btn-secondary">Generate Reports</a>
              </div>
            </div>
          </div>
        </>
      ) : <div className="spinner" />}
    </Layout>
  );
}
