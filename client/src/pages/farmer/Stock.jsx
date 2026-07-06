import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Alert from '../../components/Alert';
import { getInventory } from '../../api/inventory';
import { AlertTriangle } from 'lucide-react';

const COND_BADGE = { Good: 'badge-green', Fair: 'badge-orange', Poor: 'badge-red' };

export default function FarmerStock() {
  const [inventory, setInventory] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    getInventory().then(r => setInventory(r.data.data)).catch(() => {});
  }, []);

  const lowStock = inventory.filter(i => i.stock_quantity <= i.minimum_stock);

  return (
    <Layout title="My Stock">
      <div className="page-header">
        <h1>My Produce Stock</h1>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      {lowStock.length > 0 && (
        <div className="alert alert-warning" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <AlertTriangle size={16}/> {lowStock.length} item(s) are below minimum stock threshold.
        </div>
      )}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Produce</th><th>Category</th><th>Stock (kg)</th><th>Min. Alert (kg)</th><th>Storage</th><th>Condition</th><th>Last Updated</th><th>Status</th></tr>
            </thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr><td colSpan={8} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No stock records. List produce to see stock.</td></tr>
              ) : inventory.map(i => {
                const isLow = i.stock_quantity <= i.minimum_stock;
                return (
                  <tr key={i._id} style={{ background: isLow ? '#fff3e0' : 'inherit' }}>
                    <td style={{ fontWeight: 500 }}>{i.produce_id?.product_name}</td>
                    <td>{i.produce_id?.category}</td>
                    <td style={{ color: isLow ? 'var(--warning)' : 'inherit', fontWeight: isLow ? 700 : 400 }}>
                      {i.stock_quantity}
                      {isLow && <AlertTriangle size={13} style={{ marginLeft: 4, verticalAlign: 'middle' }}/>}
                    </td>
                    <td>{i.minimum_stock}</td>
                    <td>{i.storage_location || '—'}</td>
                    <td><span className={`badge ${COND_BADGE[i.condition]}`}>{i.condition}</span></td>
                    <td>{new Date(i.last_updated).toLocaleDateString()}</td>
                    <td><span className={`badge ${isLow ? 'badge-orange' : 'badge-green'}`}>{isLow ? 'Low Stock' : 'OK'}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
