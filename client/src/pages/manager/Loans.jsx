import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { getLoans, approveLoan, rejectLoan, addRepayment } from '../../api/loans';
import { CheckCircle, XCircle, PlusCircle } from 'lucide-react';

const fmt = n => 'FCFA ' + Number(n || 0).toLocaleString();
const STATUS_BADGE = { Active: 'badge-orange', 'Fully Repaid': 'badge-green', Defaulted: 'badge-red', Pending: 'badge-blue', Rejected: 'badge-grey' };

export default function ManagerLoans() {
  const [loans, setLoans] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [repayModal, setRepayModal] = useState(null);
  const [repayForm, setRepayForm] = useState({ amount: '', date: '' });
  const [approveModal, setApproveModal] = useState(null);
  const [due_date, setDueDate] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });

  const load = () => getLoans(statusFilter ? { status: statusFilter } : {}).then(r => setLoans(r.data.data)).catch(() => {});
  useEffect(() => { load(); }, [statusFilter]);

  const approve = async () => {
    try {
      await approveLoan(approveModal._id, { due_date });
      setApproveModal(null);
      setMsg({ type: 'success', text: 'Loan approved!' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  const reject = async (id) => {
    if (!confirm('Reject this loan application?')) return;
    try { await rejectLoan(id); load(); setMsg({ type: 'success', text: 'Loan rejected' }); }
    catch (err) { setMsg({ type: 'error', text: err.response?.data?.message || 'Error' }); }
  };

  const repay = async e => {
    e.preventDefault();
    try {
      await addRepayment(repayModal._id, repayForm);
      setRepayModal(null);
      setMsg({ type: 'success', text: 'Repayment recorded' });
      load();
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Error' });
    }
  };

  return (
    <Layout title="Loan Management">
      <div className="page-header">
        <h1>Loan Management</h1>
      </div>
      <Alert type={msg.type} message={msg.text} onClose={() => setMsg({ type: '', text: '' })} />

      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {['','Pending','Active','Fully Repaid','Defaulted','Rejected'].map(s => (
          <button key={s} className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setStatusFilter(s)}>
            {s || 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead><tr><th>Loan ID</th><th>Farmer</th><th>Amount</th><th>Total Repayable</th><th>Balance</th><th>Interest</th><th>Purpose</th><th>Status</th><th>Due Date</th><th>Actions</th></tr></thead>
            <tbody>
              {loans.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>No loans found</td></tr>
              ) : loans.map(l => (
                <tr key={l._id}>
                  <td style={{ fontFamily: 'monospace', fontSize: 11 }}>{l.loan_id}</td>
                  <td style={{ fontWeight: 500 }}>{l.farmer_id?.full_name}</td>
                  <td>{fmt(l.loan_amount)}</td>
                  <td>{fmt(l.total_repayable)}</td>
                  <td style={{ fontWeight: 600, color: l.balance > 0 ? 'var(--warning)' : 'var(--primary)' }}>{fmt(l.balance)}</td>
                  <td>{l.interest_rate}%</td>
                  <td style={{ maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.purpose}</td>
                  <td><span className={`badge ${STATUS_BADGE[l.status]}`}>{l.status}</span></td>
                  <td>{l.due_date ? new Date(l.due_date).toLocaleDateString() : '—'}</td>
                  <td style={{ display: 'flex', gap: 4 }}>
                    {l.status === 'Pending' && (
                      <>
                        <button className="btn-icon" title="Approve" style={{ color: 'var(--primary)' }} onClick={() => { setDueDate(''); setApproveModal(l); }}><CheckCircle size={16}/></button>
                        <button className="btn-icon" title="Reject" style={{ color: 'var(--danger)' }} onClick={() => reject(l._id)}><XCircle size={16}/></button>
                      </>
                    )}
                    {['Active','Defaulted'].includes(l.status) && (
                      <button className="btn-icon" title="Repayment" style={{ color: 'var(--primary)' }} onClick={() => { setRepayForm({ amount: '', date: '' }); setRepayModal(l); }}><PlusCircle size={16}/></button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {approveModal && (
        <Modal title={`Approve Loan — ${approveModal.loan_id}`} onClose={() => setApproveModal(null)}>
          <div className="alert alert-info" style={{ marginBottom: 12 }}>
            Farmer: <strong>{approveModal.farmer_id?.full_name}</strong><br/>
            Amount: <strong>{fmt(approveModal.loan_amount)}</strong> @ {approveModal.interest_rate}% = <strong>{fmt(approveModal.total_repayable)}</strong>
          </div>
          <div className="form-group">
            <label className="form-label">Set Due Date</label>
            <input className="form-control" type="date" value={due_date} onChange={e => setDueDate(e.target.value)} />
          </div>
          <div className="form-actions">
            <button className="btn btn-secondary" onClick={() => setApproveModal(null)}>Cancel</button>
            <button className="btn btn-primary" onClick={approve}>Confirm Approval</button>
          </div>
        </Modal>
      )}

      {repayModal && (
        <Modal title={`Record Repayment — ${repayModal.loan_id}`} onClose={() => setRepayModal(null)}>
          <div className="alert alert-info" style={{ marginBottom: 12 }}>
            Balance: <strong>{fmt(repayModal.balance)}</strong>
          </div>
          <form onSubmit={repay}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Amount (FCFA) *</label><input className="form-control" type="number" min="1" name="amount" value={repayForm.amount} onChange={e => setRepayForm(f => ({ ...f, amount: e.target.value }))} required /></div>
              <div className="form-group"><label className="form-label">Date</label><input className="form-control" type="date" name="date" value={repayForm.date} onChange={e => setRepayForm(f => ({ ...f, date: e.target.value }))} /></div>
            </div>
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={() => setRepayModal(null)}>Cancel</button>
              <button type="submit" className="btn btn-primary">Record</button>
            </div>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
