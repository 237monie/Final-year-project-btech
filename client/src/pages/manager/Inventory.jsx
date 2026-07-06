import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { getInventory } from '../../api/inventory';
import { AlertTriangle } from 'lucide-react';

const COND_BADGE = { Good: 'badge-green', Fair: 'badge-orange', Poor: 'badge-red' };

export default function ManagerInventory() {
  const [inventory, setInventory] = useState([]);
  const [showLow, setShowLow] = useState(false);

  const load = (low = showLow) => {
    getInventory(low ? { low_stock: 'true' } : {}).then(r => setInventory(r.data.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const toggle = () => { const n = !showLow; setShowLow(n); load(n); };

  const lowCount = inventory.filter(i => i.stock_quantity <= i.minimum_stock).length;

  return (
    <Layout title="Inventory Management">
      <div className="page-header">
        <h1>Inventory Management</h1>
        <button className={`btn ${showLow ? 'btn-warning' : 'btn-secondary'}`} onClick={toggle}>
          <AlertTriangle size={15}/> {showLow ? 'Show All' : `Low Stock Only (${lowCount})`}
        </button>
      </div>

      {lowCount > 0 && !showLow && (
        <div className="alert alert-warning" style={{ marginBottom: 16 }}>
          <AlertTriangle size={15} style={{ marginRight: 6, verticalAlign: 'middle' }}/>
          {lowCount} items are below minimum stock threshold.
        </div>
      )}

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Inv. ID</th><th>Produce</th><th>Farmer</th><th>Stock (kg)</th><th>Min. Stock</th><th>Storage</th><th>Condition</th><th>Last Updated</th><th>Alert</th></tr></thead>
            <tbody>
              {inventory.length === 0 ? (
                <tr><td colSpan={9} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No inventory records</td></tr>
              ) : inventory.map(i => {
                const isLow = i.stock_quantity <= i.minimum_stock;
                return (
                  <tr key={i._id} style={{ background: isLow ? '#fff3e0' : '' }}>
                    <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{i.inventory_id}</td>
                    <td style={{ fontWeight: 500 }}>{i.produce_id?.product_name}</td>
                    <td>{i.produce_id?.farmer_id?.full_name}</td>
                    <td style={{ fontWeight: isLow ? 700 : 400, color: isLow ? 'var(--warning)' : '' }}>{i.stock_quantity}</td>
                    <td>{i.minimum_stock}</td>
                    <td>{i.storage_location || '—'}</td>
                    <td><span className={`badge ${COND_BADGE[i.condition]}`}>{i.condition}</span></td>
                    <td>{new Date(i.last_updated).toLocaleDateString()}</td>
                    <td>{isLow ? <span className="badge badge-orange"><AlertTriangle size={11}/> Low</span> : <span className="badge badge-green">OK</span>}</td>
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
