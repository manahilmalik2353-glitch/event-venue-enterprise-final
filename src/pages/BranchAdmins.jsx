import { useEffect, useState } from 'react';
import { Plus, Pencil, Power, Search } from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import api, { getError } from '../api';

const emptyForm = { name: '', email: '', password: '', branch_id: '' };

export default function BranchAdmins() {
  const [admins, setAdmins] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');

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
      const [adminsRes, branchesRes] = await Promise.all([
        api.get('/branch-admins'),
        api.get('/branches'),
      ]);
      setAdmins(adminsRes.data);
      setBranches(branchesRes.data.filter((b) => b.status === 'active'));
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

  const openEdit = (a) => {
    setForm({ name: a.name, email: a.email, password: '', branch_id: String(a.branch_id) });
    setEditId(a.id);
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
        await api.put(`/branch-admins/${editId}`, {
          name: form.name,
          branch_id: Number(form.branch_id),
          password: form.password || undefined,
        });
        flash('Branch admin updated ✨');
      } else {
        await api.post('/branch-admins', { ...form, branch_id: Number(form.branch_id) });
        flash('Branch admin created ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (a) => {
    try {
      await api.put(`/branch-admins/${a.id}`, { is_active: !a.is_active });
      flash(a.is_active ? `${a.name} disabled` : `${a.name} enabled ✨`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const shown = admins.filter((a) =>
    `${a.name} ${a.email} ${a.branch_name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar title="Branch Admins" subtitle="Assign an admin to every branch" />
      {toast && <div className="toast">{toast}</div>}

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by name, email or branch"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="spacer"></div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={17} /> Add Branch Admin
        </button>
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading admins ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No branch admins found</h3>
          <p>Add the first admin for a branch.</p>
        </div>
      ) : (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="table admin-table">
            <thead>
              <tr>
                <th>Admin</th>
                <th>Branch</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id}>
                  <td>
                    <div className="person">
                      <div className="avatar sm">{a.name.charAt(0)}</div>
                      <div>
                        <b>{a.name}</b>
                        <small>{a.email}</small>
                      </div>
                    </div>
                  </td>
                  <td>{a.branch_name}</td>
                  <td>
                    <span className={`badge ${a.is_active ? 'badge-confirmed' : 'badge-cancelled'}`}>
                      {a.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td>{String(a.created_at).slice(0, 10)}</td>
                  <td>
                    <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(a)}>
                      <Pencil size={16} />
                    </button>
                    <button
                      type="button"
                      className={`icon-btn ${a.is_active ? 'danger' : 'success'}`}
                      title={a.is_active ? 'Disable account' : 'Enable account'}
                      onClick={() => toggleActive(a)}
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
        title={modal === 'edit' ? 'Edit Branch Admin' : 'Add Branch Admin'}
        onClose={() => setModal(null)}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field">
            <label>Full name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. Ayesha Khan" required />
          </div>

          <div className="field">
            <label>Email *</label>
            <input
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="admin@grandvenues.com"
              disabled={modal === 'edit'}
              required
            />
          </div>

          <div className="field">
            <label>Branch *</label>
            <select value={form.branch_id} onChange={set('branch_id')} required>
              <option value="">Select a branch</option>
              {branches.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div className="field">
            <label>{modal === 'edit' ? 'New password (optional)' : 'Password *'}</label>
            <input
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder="At least 8 characters"
              required={modal !== 'edit'}
            />
            {modal === 'edit' && (
              <div className="field-hint">
                Leave empty to keep the old password. A new password also unlocks the account.
              </div>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Create Admin'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}