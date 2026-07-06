import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getLoans, applyLoan, addRepayment } from '../../api/loans';
import { Plus, CreditCard } from 'lucide-react';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();
const STATUS_BADGE = { Active: 'badge-orange', 'Fully Repaid': 'badge-green', Defaulted: 'badge-red', Pending: 'badge-blue', Rejected: 'badge-grey' };

export default function FarmerLoans() {
  const [loans, setLoans] = useState([]);
  const [applyModal, setApplyModal] = useState(false);
  const [repayModal, setRepayModal] = useState(null);
  const [form, setForm] = useState({ loan_amount: '', purpose: '', due_date: '', interest_rate: '5.0' });
  const [repayForm, setRepayForm] = useState({ amount: '', date: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getLoans().then(r => setLoans(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const handleRepay = e => setRepayForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const preview = form.loan_amount
    ? parseFloat(form.loan_amount) + (parseFloat(form.loan_amount) * parseFloat(form.interest_rate || 5) / 100)
    : 0;

  const apply = async e => {
    e.preventDefault();
    try {
      await applyLoan(form);
      setApplyModal(false);
      setMsg({ type: 'success', text: 'Loan application submitted. Awaiting Manager approval.' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error applying for loan' });
    }
  };

  const repay = async e => {
    e.preventDefault();
    try {
      await addRepayment(repayModal._id, repayForm);
      setRepayModal(null);
      setMsg({ type: 'success', text: 'Repayment recorded!' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error recording repayment' });
    }
  };

  return (
    <Layout title="My Loans">
      <div className="page-header">
        <h1>My Loans</h1>
        <button className="btn btn-primary" onClick={() => { setForm({ loan_amount: '', purpose: '', due_date: '', interest_rate: '5.0' }); setApplyModal(true); }}>
          <Plus size={16}/> Apply for Loan
        </button>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      {loans.length === 0 ? (
        <div className="empty-state"><CreditCard size={48}/><p>No loan applications yet.</p></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {loans.map(l => {
            const progress = l.total_repayable > 0 ? (l.amount_repaid / l.total_repayable) * 100 : 0;
            return (
              <div key={l._id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <span style={{ fontFamily: 'monospace', fontSize: 12, color: 'var(--text-muted)' }}>{l.loan_id}</span>
                    <h3 style={{ fontWeight: 600, marginTop: 2 }}>{l.purpose}</h3>
                  </div>
                  <span className={`badge ${STATUS_BADGE[l.status]}`}>{l.status}</span>
                </div>
                <div className="grid grid-4" style={{ marginBottom: 12 }}>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Principal</div><div style={{ fontWeight: 600 }}>{fmt(l.loan_amount)}</div></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Total Repayable</div><div style={{ fontWeight: 600 }}>{fmt(l.total_repayable)}</div></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Repaid</div><div style={{ fontWeight: 600, color: 'var(--primary)' }}>{fmt(l.amount_repaid)}</div></div>
                  <div><div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Balance</div><div style={{ fontWeight: 700, color: l.balance > 0 ? 'var(--warning)' : 'var(--primary)' }}>{fmt(l.balance)}</div></div>
                </div>
                <div style={{ background: '#f5f5f5', borderRadius: 4, height: 8, marginBottom: 8 }}>
                  <div style={{ background: 'var(--primary)', borderRadius: 4, height: '100%', width: `${Math.min(progress, 100)}%`, transition: 'width 0.3s' }}/>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 12 }}>
                  <span>{progress.toFixed(0)}% repaid</span>
                  {l.due_date && <span>Due: {new Date(l.due_date).toLocaleDateString()}</span>}
                </div>
                {['Active', 'Defaulted'].includes(l.status) && (
                  <button className="btn btn-primary btn-sm" onClick={() => { setRepayForm({ amount: '', date: '' }); setRepayModal(l); }}>
                    + Record Repayment
                  </button>
                )}
                {l.repayments?.length > 0 && (
                  <details style={{ marginTop: 12 }}>
                    <summary style={{ cursor: 'pointer', fontSize: 13, color: 'var(--primary)' }}>Repayment History ({l.repayments.length})</summary>
                    <table style={{ marginTop: 8, width: '100%' }}>
                      <thead><tr><th style={{ textAlign: 'left', padding: '4px 0', fontSize: 11 }}>Amount</th><th style={{ textAlign: 'left', padding: '4px 0', fontSize: 11 }}>Date</th></tr></thead>
                      <tbody>
                        {l.repayments.map((r, i) => (
                          <tr key={i}><td style={{ padding: '4px 0', fontSize: 13 }}>{fmt(r.amount)}</td><td style={{ padding: '4px 0', fontSize: 13 }}>{new Date(r.date).toLocaleDateString()}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </details>
                )}
              </div>
            );
          })}
        </div>
      )}

      {applyModal && (
        <Modal title="Apply for Loan" onClose={() => setApplyModal(false)}>
          <form onSubmit={apply}>
            <div className="form-group">
              <label className="form-label">Loan Amount (FCFA) *</label>
              <input className="form-control" type="number" min="1" name="loan_amount" value={form.loan_amount} onChange={handle} required />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Interest Rate (%)</label>
                <input className="form-control" type="number" step="0.1" min="0" name="interest_rate" value={form.interest_rate} onChange={handle} />
              </div>
              <div className="form-group">
                <label className="form-label">Proposed Due Date</label>
                <input className="form-control" type="date" name="due_date" value={form.due_date} onChange={handle} />
              </div>
            </div>
            {preview > 0 && (
              <div className="alert alert-info" style={{ marginBottom: 12 }}>
                Total repayable: <strong>{fmt(preview)}</strong> (includes {form.interest_rate}% interest)
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Purpose *</label>
              <textarea className="form-control" name="purpose" value={form.purpose} onChange={handle} rows={3} required style={{ resize: 'vertical' }} />
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setApplyModal(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Submit Application</button>
            </div>
          </form>
        </Modal>
      )}

      {repayModal && (
        <Modal title={`Record Repayment — ${repayModal.loan_id}`} onClose={() => setRepayModal(null)}>
          <div className="alert alert-info" style={{ marginBottom: 16 }}>
            Outstanding balance: <strong>{fmt(repayModal.balance)}</strong>
          </div>
          <form onSubmit={repay}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Amount (FCFA) *</label>
                <input className="form-control" type="number" min="1" max={repayModal.balance} name="amount" value={repayForm.amount} onChange={handleRepay} required />
              </div>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="form-control" type="date" name="date" value={repayForm.date} onChange={handleRepay} />
              </div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setRepayModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Record Repayment</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
