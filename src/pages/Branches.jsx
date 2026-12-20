import { useEffect, useState } from 'react';
import { Plus, Pencil, Power, MapPin, Phone, Mail, Building2, Search } from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import api, { getError } from '../api';

const emptyForm = { name: '', city: '', address: '', phone: '', email: '', status: 'active' };

export default function Branches() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [modal, setModal] = useState(null); // null, 'add' or 'edit'
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirm, setConfirm] = useState(null); // branch waiting to be deactivated
  const [toast, setToast] = useState('');

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const { data } = await api.get('/branches');
      setBranches(data);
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

  const openEdit = (b) => {
    setForm({
      name: b.name,
      city: b.city,
      address: b.address || '',
      phone: b.phone || '',
      email: b.email || '',
      status: b.status,
    });
    setEditId(b.id);
    setFormError('');
    setModal('edit');
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);
    try {
      if (modal === 'edit') {
        await api.put(`/branches/${editId}`, form);
        flash('Branch updated ✨');
      } else {
        await api.post('/branches', form);
        flash('New branch created ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const deactivate = async () => {
    try {
      await api.delete(`/branches/${confirm.id}`);
      flash(`${confirm.name} deactivated`);
      setConfirm(null);
      load();
    } catch (err) {
      setConfirm(null);
      setPageError(getError(err));
    }
  };

  const activate = async (b) => {
    try {
      await api.put(`/branches/${b.id}`, { ...b, status: 'active' });
      flash(`${b.name} is active again ✨`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const shown = branches.filter(
    (b) =>
      (filter === 'all' || b.status === filter) &&
      `${b.name} ${b.city}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar title="Branch Management" subtitle="Add, edit and view all your branches" />
      {toast && <div className="toast">{toast}</div>}

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search by branch or city"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="chips">
          {['all', 'active', 'inactive'].map((f) => (
            <button
              key={f}
              type="button"
              className={`chip ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="spacer"></div>
        <button type="button" className="btn btn-primary" onClick={openAdd}>
          <Plus size={17} /> Add Branch
        </button>
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading branches ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No branches found</h3>
          <p>Try a different search, or add a new branch.</p>
        </div>
      ) : (
        <div className="branch-grid">
          {shown.map((b) => (
            <div className={`card branch-card ${b.status === 'inactive' ? 'inactive' : ''}`} key={b.id}>
              <div className="branch-top">
                <div className="branch-icon"><Building2 size={24} /></div>
                <div>
                  <h3>{b.name}</h3>
                  <small>{b.city}</small>
                </div>
                <span className={`badge branch-badge ${b.status === 'active' ? 'badge-confirmed' : 'badge-cancelled'}`}>
                  {b.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="branch-body">
                <div><MapPin size={16} /> {b.address || 'No address added'}</div>
                <div><Phone size={16} /> {b.phone || 'No phone added'}</div>
                <div><Mail size={16} /> {b.email || 'No email added'}</div>
              </div>

              <div className="branch-stats">
                <div><b>{b.venues_count}</b><small>Venues</small></div>
                <div><b>{b.bookings_count}</b><small>Bookings</small></div>
              </div>

              <div className="branch-actions">
                <button type="button" className="btn btn-soft btn-sm" onClick={() => openEdit(b)}>
                  <Pencil size={15} /> Edit
                </button>
                {b.status === 'active' ? (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirm(b)}>
                    <Power size={15} /> Deactivate
                  </button>
                ) : (
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => activate(b)}>
                    <Power size={15} /> Activate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ---------- Add / Edit popup ---------- */}
      <Modal
        open={modal !== null}
        title={modal === 'edit' ? 'Edit Branch' : 'Add New Branch'}
        onClose={() => setModal(null)}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field-row">
            <div className="field">
              <label>Branch name *</label>
              <input value={form.name} onChange={set('name')} placeholder="e.g. Peshawar Branch" required />
            </div>
            <div className="field">
              <label>City *</label>
              <input value={form.city} onChange={set('city')} placeholder="e.g. Peshawar" required />
            </div>
          </div>

          <div className="field">
            <label>Address</label>
            <input value={form.address} onChange={set('address')} placeholder="Street, area" />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Phone</label>
              <input value={form.phone} onChange={set('phone')} placeholder="091-1234567" />
            </div>
            <div className="field">
              <label>Email</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="branch@grandvenues.com" />
            </div>
          </div>

          {modal === 'edit' && (
            <div className="field">
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Create Branch'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ---------- Deactivate confirmation ---------- */}
      <Modal open={!!confirm} title="Deactivate this branch?" onClose={() => setConfirm(null)} width={450}>
        <p className="confirm-text">
          <b>{confirm?.name}</b> will be marked inactive. Its users will not be able to login, but all
          bookings and history stay safe. You can activate it again anytime.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft" onClick={() => setConfirm(null)}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={deactivate}>Yes, deactivate</button>
        </div>
      </Modal>
    </>
  );
}