import { useEffect, useState } from 'react';
import {
  Plus, Pencil, Trash2, Search, Users, Wrench, MapPin,
  Heart, Briefcase, UtensilsCrossed, Trees, CheckCircle2,
} from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';
import '../styles/venues.css';

const TYPES = {
  wedding_hall: { label: 'Wedding Hall', icon: Heart, img: '/images/wedding.jpg' },
  conference_hall: { label: 'Conference Hall', icon: Briefcase, img: '/images/conference.jpg' },
  banquet_hall: { label: 'Banquet Hall', icon: UtensilsCrossed, img: '/images/banquet.jpg' },
  outdoor: { label: 'Outdoor Space', icon: Trees, img: '/images/outdoor.jpg' },
};

const emptyForm = {
  name: '',
  type: 'wedding_hall',
  capacity: '',
  price_per_event: '',
  description: '',
  status: 'available',
  branch_id: '',
};

const money = (value) => `Rs. ${Number(value).toLocaleString()}`;

export default function Venues() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';
  const canManage = user.role !== 'branch_user'; // staff can only view

  const [venues, setVenues] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [branchFilter, setBranchFilter] = useState('all');

  const [modal, setModal] = useState(null); // null, 'add' or 'edit'
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [confirm, setConfirm] = useState(null); // venue waiting to be deleted
  const [toast, setToast] = useState('');

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const requests = [api.get('/venues')];
      if (isSuper) requests.push(api.get('/branches'));
      const [venuesRes, branchesRes] = await Promise.all(requests);
      setVenues(venuesRes.data);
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

  const openEdit = (v) => {
    setForm({
      name: v.name,
      type: v.type,
      capacity: String(v.capacity),
      price_per_event: String(Number(v.price_per_event)),
      description: v.description || '',
      status: v.status,
      branch_id: String(v.branch_id),
    });
    setEditId(v.id);
    setFormError('');
    setModal('edit');
  };

  const save = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      name: form.name,
      type: form.type,
      capacity: Number(form.capacity),
      price_per_event: Number(form.price_per_event),
      description: form.description,
      status: form.status,
    };

    try {
      if (modal === 'edit') {
        await api.put(`/venues/${editId}`, payload);
        flash('Venue updated ✨');
      } else {
        if (isSuper) payload.branch_id = Number(form.branch_id);
        await api.post('/venues', payload);
        flash('New venue added ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  // Quick switch between available and maintenance
  const toggleMaintenance = async (v) => {
    const status = v.status === 'available' ? 'maintenance' : 'available';
    try {
      await api.put(`/venues/${v.id}`, {
        name: v.name,
        type: v.type,
        capacity: v.capacity,
        price_per_event: Number(v.price_per_event),
        description: v.description,
        status,
      });
      flash(status === 'maintenance' ? `${v.name} is under maintenance` : `${v.name} is available again ✨`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const remove = async () => {
    const venue = confirm;
    setConfirm(null);
    try {
      await api.delete(`/venues/${venue.id}`);
      flash(`${venue.name} deleted`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const shown = venues.filter(
    (v) =>
      (typeFilter === 'all' || v.type === typeFilter) &&
      (branchFilter === 'all' || String(v.branch_id) === branchFilter) &&
      `${v.name} ${v.branch_name}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar
        title="Venue Management"
        subtitle={isSuper ? 'All venues across your branches' : `Venues of ${user.branch}`}
      />
      {toast && <div className="toast">{toast}</div>}

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search venue or branch"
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

        {canManage && (
          <button type="button" className="btn btn-primary" onClick={openAdd}>
            <Plus size={17} /> Add Venue
          </button>
        )}
      </div>

      <div className="chips" style={{ marginBottom: 18, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`chip ${typeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setTypeFilter('all')}
        >
          All
        </button>
        {Object.entries(TYPES).map(([key, t]) => (
          <button
            key={key}
            type="button"
            className={`chip ${typeFilter === key ? 'active' : ''}`}
            onClick={() => setTypeFilter(key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading venues ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No venues found</h3>
          <p>Try another filter{canManage ? ', or add a new venue.' : '.'}</p>
        </div>
      ) : (
        <>
          <p className="result-count">Showing {shown.length} venue{shown.length === 1 ? '' : 's'}</p>

          <div className="vn-grid">
            {shown.map((v) => {
              const t = TYPES[v.type];
              const maint = v.status === 'maintenance';
              return (
                <div className={`card vn-card ${maint ? 'maint' : ''}`} key={v.id}>
                  <div className="vn-img">
                    <div className="vn-bg" style={{ backgroundImage: `url(${t.img})` }}></div>
                    <span className="vn-tag"><t.icon size={14} /> {t.label}</span>
                    <span className={`badge vn-status ${maint ? 'badge-pending' : 'badge-confirmed'}`}>
                      {maint ? 'Maintenance' : 'Available'}
                    </span>
                  </div>

                  <div className="vn-body">
                    <h3>{v.name}</h3>
                    <div className="vn-branch"><MapPin size={14} /> {v.branch_name}</div>
                    <p className="vn-desc">{v.description || 'No description added.'}</p>
                  </div>

                  <div className="vn-meta">
                    <div>
                      <small>Capacity</small>
                      <b><Users size={16} /> {v.capacity}</b>
                    </div>
                    <div>
                      <small>Price per event</small>
                      <b>{money(v.price_per_event)}</b>
                    </div>
                  </div>

                  {canManage && (
                    <div className="vn-actions">
                      <button type="button" className="btn btn-soft" onClick={() => openEdit(v)}>
                        <Pencil size={15} /> Edit
                      </button>
                      <button
                        type="button"
                        className={`icon-btn ${maint ? 'success' : ''}`}
                        title={maint ? 'Make available' : 'Set under maintenance'}
                        onClick={() => toggleMaintenance(v)}
                      >
                        {maint ? <CheckCircle2 size={17} /> : <Wrench size={17} />}
                      </button>
                      <button
                        type="button"
                        className="icon-btn danger"
                        title="Delete venue"
                        onClick={() => setConfirm(v)}
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ---------- Add / Edit popup ---------- */}
      <Modal
        open={modal !== null}
        title={modal === 'edit' ? 'Edit Venue' : 'Add New Venue'}
        onClose={() => setModal(null)}
        width={580}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field">
            <label>Venue name *</label>
            <input value={form.name} onChange={set('name')} placeholder="e.g. Rose Garden Lawn" required />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Venue type *</label>
              <select value={form.type} onChange={set('type')}>
                {Object.entries(TYPES).map(([key, t]) => (
                  <option key={key} value={key}>{t.label}</option>
                ))}
              </select>
            </div>

            {isSuper && modal === 'add' ? (
              <div className="field">
                <label>Branch *</label>
                <select value={form.branch_id} onChange={set('branch_id')} required>
                  <option value="">Select a branch</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="field">
                <label>Status</label>
                <select value={form.status} onChange={set('status')}>
                  <option value="available">Available</option>
                  <option value="maintenance">Under maintenance</option>
                </select>
              </div>
            )}
          </div>

          <div className="field-row">
            <div className="field">
              <label>Capacity (guests) *</label>
              <input type="number" min="1" value={form.capacity} onChange={set('capacity')} placeholder="e.g. 400" required />
            </div>
            <div className="field">
              <label>Price per event (Rs.) *</label>
              <input type="number" min="0" value={form.price_per_event} onChange={set('price_per_event')} placeholder="e.g. 150000" required />
            </div>
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              rows="3"
              value={form.description}
              onChange={set('description')}
              placeholder="A few words about this venue"
              maxLength={500}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Add Venue'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ---------- Delete confirmation ---------- */}
      <Modal open={!!confirm} title="Delete this venue?" onClose={() => setConfirm(null)} width={450}>
        <p className="confirm-text">
          <b>{confirm?.name}</b> will be deleted for good. If this venue already has bookings, it cannot be
          deleted, and you should use the maintenance button instead.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft" onClick={() => setConfirm(null)}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={remove}>Yes, delete</button>
        </div>
      </Modal>
    </>
  );
}