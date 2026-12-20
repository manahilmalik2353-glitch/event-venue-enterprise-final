import { useEffect, useState } from 'react';
import { Plus, Pencil, Power, Search } from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';
import '../styles/people.css';

const emptyForm = { name: '', email: '', password: '', branch_id: '' };

export default function BranchUsers() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';

  const [users, setUsers] = useState([]);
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
  const [toast, setToast] = useState('');

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const requests = [api.get('/users')];
      if (isSuper) requests.push(api.get('/branches'));
      const [usersRes, branchesRes] = await Promise.all(requests);
      setUsers(usersRes.data);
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

  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, password: '', branch_id: String(u.branch_id) });
    setEditId(u.id);
    setFormError('');
    setModal('edit');
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError('');

    if (form.password && form.password.length < 8) {
      setFormError('Password must be at least 8 characters');
      return;
    }

    setSaving(true);
    try {
      if (modal === 'edit') {
        const payload = { name: form.name, password: form.password || undefined };
        if (isSuper) payload.branch_id = Number(form.branch_id);
        await api.put(`/users/${editId}`, payload);
        flash('User updated ✨');
      } else {
        const payload = { name: form.name, email: form.email, password: form.password };
        if (isSuper) payload.branch_id = Number(form.branch_id);
        await api.post('/users', payload);
        flash('User created ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (u) => {
    try {
      await api.put(`/users/${u.id}`, { is_active: !u.is_active });
      flash(u.is_active ? `${u.name} disabled` : `${u.name} enabled ✨`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const shown = users.filter(
    (u) =>
      (branchFilter === 'all' || String(u.branch_id) === branchFilter) &&
      `${u.name} ${u.email}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar
        title="Branch Users"
        subtitle={isSuper ? 'Staff accounts of all branches' : `Staff accounts of ${user.branch}`}
      />
      {toast && <div className="toast">{toast}</div>}

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by name or email"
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
          <Plus size={17} /> Add User
        </button>
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading users ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No users found</h3>
          <p>Add a staff account for your branch.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table admin-table">
            <thead>
              <tr>
                <th>User</th>
                {isSuper && <th>Branch</th>}
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="person">
                      <div className="avatar sm">{u.name.charAt(0)}</div>
                      <div>
                        <b>{u.name}</b>
                        <small>{u.email}</small>
                      </div>
                    </div>
                  </td>
                  {isSuper && <td><span className="branch-pill">{u.branch_name}</span></td>}
                  <td>Branch User</td>
                  <td>
                    <span className={`badge ${u.is_active ? 'badge-confirmed' : 'badge-cancelled'}`}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td>{String(u.created_at).slice(0, 10)}</td>
                  <td>
                    <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(u)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className={`icon-btn ${u.is_active ? 'danger' : 'success'}`}
                      title={u.is_active ? 'Disable account' : 'Enable account'}
                      onClick={() => toggleActive(u)}
                    >
                      <Power size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ---------- Add / Edit popup ---------- */}
      <Modal
        open={modal !== null}
        title={modal === 'edit' ? 'Edit User' : 'Add Branch User'}
        onClose={() => setModal(null)}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field">
            <label>Full name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. Bilal Ahmed" required />
          </div>

          <div className="field">
            <label>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="staff@grandvenues.com"
              disabled={modal === 'edit'}
              required
            />
          </div>

          {isSuper && (
            <div className="field">
              <label>Branch *</label>
              <select value={form.branch_id} onChange={set('branch_id')} required>
                <option value="">Select a branch</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
          )}

          <div className="field">
            <label>{modal === 'edit' ? 'New password (optional)' : 'Password *'}</label>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="At least 8 characters"
              required={modal !== 'edit'}
            />
            {modal === 'edit' ? (
              <div className="field-hint">
                Leave empty to keep the old password. A new password also unlocks the account.
              </div>
            ) : (
              !isSuper && (
                <div className="field-hint">This user will be added to {user.branch} only.</div>
              )
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}