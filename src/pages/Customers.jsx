import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Search, Phone, Users, Building2 } from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';
import '../styles/people.css';

const emptyForm = { name: '', phone: '', email: '', address: '', branch_id: '' };

export default function Customers() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';
  const canDelete = user.role !== 'branch_user'; // staff can add and edit, but not delete

  const [customers, setCustomers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [search, setSearch] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');

  const [modal, setModal] = useState(null); // null, 'add' or 'edit'
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirm, setConfirm] = useState(null); // customer waiting to be deleted
  const [toast, setToast] = useState('');

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const requests = [api.get('/customers')];
      if (isSuper) requests.push(api.get('/branches'));
      const [customersRes, branchesRes] = await Promise.all(requests);
      setCustomers(customersRes.data);
      if (branchesRes) setBranches(branchesRes.data.filter((b) => b.status === 'active'));
      setPageError('');
    } catch (err) {
      setPageError(getError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const openAdd = () => {
    setForm(emptyForm);
    setEditId(null);
    setFormError('');
    setModal('add');
  };

  const openEdit = (c) => {
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      address: c.address || '',
      branch_id: String(c.branch_id),
    });
    setEditId(c.id);
    setFormError('');
    setModal('edit');
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!/^[0-9+\-\s]{7,20}$/.test(form.phone)) {
      setFormError('Phone number can only have digits, + and -, at least 7 characters');
      return;
    }

    setSaving(true);
    const payload = {
      name: form.name,
      phone: form.phone,
      email: form.email,
      address: form.address,
    };

    try {
      if (modal === 'edit') {
        await api.put(`/customers/${editId}`, payload);
        flash('Customer updated ✨');
      } else {
        if (isSuper) payload.branch_id = Number(form.branch_id);
        await api.post('/customers', payload);
        flash('Customer registered ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    const customer = confirm;
    setConfirm(null);
    try {
      await api.delete(`/customers/${customer.id}`);
      flash(`${customer.name} deleted`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const shown = customers.filter(
    (c) =>
      (branchFilter === 'all' || String(c.branch_id) === branchFilter) &&
      `${c.name} ${c.phone} ${c.email || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar
        title="Customer Management"
        subtitle={isSuper ? 'All customers across your branches' : `Customers of ${user.branch}`}
      />
      {toast && <div className="toast">{toast}</div>}

      <div className="mini-stats">
        <div className="card mini-stat">
          <div className="stat-icon" style={{ background: 'var(--pink)' }}><Users size={22} /></div>
          <div>
            <b>{customers.length}</b>
            <small>Registered customers</small>
          </div>
        </div>
        {isSuper && (
          <div className="card mini-stat">
            <div className="stat-icon" style={{ background: 'var(--lavender)' }}><Building2 size={22} /></div>
            <div>
              <b>{new Set(customers.map((c) => c.branch_id)).size}</b>
              <small>Branches with customers</small>
            </div>
          </div>
        )}
      </div>

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by name, phone or email"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {isSuper && (
          <select className="select-filter" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
            <option value="all">All branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        )}

        <div className="spacer"></div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={17} /> Add Customer
        </button>
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading customers ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No customers found</h3>
          <p>Try another search, or register a new customer.</p>
        </div>
      ) : (
        <>
          <p className="result-count">Showing {shown.length} customer{shown.length === 1 ? '' : 's'}</p>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <table className="table admin-table">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Address</th>
                  {isSuper && <th>Branch</th>}
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="person">
                        <div className="avatar sm">{c.name.charAt(0)}</div>
                        <div>
                          <b>{c.name}</b>
                          <small>{c.email || 'No email'}</small>
                        </div>
                      </div>
                    </td>
                    <td><span className="phone-pill"><Phone size={13} /> {c.phone}</span></td>
                    <td><span className="muted-text">{c.address || '—'}</span></td>
                    {isSuper && <td><span className="branch-pill">{c.branch_name}</span></td>}
                    <td>{String(c.created_at).slice(0, 10)}</td>
                    <td>
                      <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(c)}>
                        <Pencil size={16} />
                      </button>
                      {canDelete && (
                        <button type="button" className="icon-btn danger" title="Delete" onClick={() => setConfirm(c)}>
                          <Trash2 size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* ---------- Add / Edit popup ---------- */}
      <Modal
        open={modal !== null}
        title={modal === 'edit' ? 'Edit Customer' : 'Register New Customer'}
        onClose={() => setModal(null)}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field">
            <label>Full name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. Sana Ahmed" required />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Phone *</label>
              <input value={form.phone} onChange={set('phone')} placeholder="0300-1234567" required />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="name@example.com" />
            </div>
          </div>

          <div className="field">
            <label>Address</label>
            <input value={form.address} onChange={set('address')} placeholder="Area, city" />
          </div>

          {isSuper && modal === 'add' && (
            <div className="field">
              <label>Branch *</label>
              <select value={form.branch_id} onChange={set('branch_id')} required>
                <option value="">Select a branch</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
              <div className="field-hint">A customer belongs to one branch only.</div>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Register Customer'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ---------- Delete confirmation ---------- */}
      <Modal open={!!confirm} title="Delete this customer?" onClose={() => setConfirm(null)} width={450}>
        <p className="confirm-text">
          <b>{confirm?.name}</b> will be deleted for good. If this customer already has bookings, they cannot
          be deleted, because the booking history must stay safe.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft" onClick={() => setConfirm(null)}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={remove}>Yes, delete</button>
        </div>
      </Modal>
    </>
  );
}