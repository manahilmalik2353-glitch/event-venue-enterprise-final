import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Plus, Pencil, XCircle, CheckCircle2, Search, CalendarCheck, Clock, AlertTriangle,
} from 'lucide-react';
import Topbar from '../components/Topbar';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';
import '../styles/bookings.css';

const EVENT_TYPES = [
  'Wedding', 'Reception', 'Engagement', 'Mehndi', 'Birthday Party',
  'Anniversary', 'Conference', 'Seminar', 'Corporate Meeting',
];

const emptyForm = {
  venue_id: '',
  customer_id: '',
  event_type: '',
  guest_count: '',
  event_date: '',
  start_time: '18:00',
  end_time: '23:00',
  total_amount: '',
  status: 'pending',
  special_requests: '',
};

const today = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD
const fmtDate = (d) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const money = (v) => `Rs. ${Number(v).toLocaleString()}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export default function Bookings() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';
  const location = useLocation();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [venues, setVenues] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');

  const [modal, setModal] = useState(null); // null, 'add' or 'edit'
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [check, setCheck] = useState(null); // live availability result

  const [confirm, setConfirm] = useState(null); // booking waiting to be cancelled
  const [toast, setToast] = useState('');

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const load = async () => {
    try {
      const [bRes, vRes, cRes] = await Promise.all([
        api.get('/bookings'),
        api.get('/venues'),
        api.get('/customers'),
      ]);
      setBookings(bRes.data);
      setVenues(vRes.data);
      setCustomers(cRes.data);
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

  /* ---------- Open the form ---------- */
  const openAdd = (prefill = {}) => {
    const venue = venues.find((v) => String(v.id) === String(prefill.venue_id));
    setForm({
      ...emptyForm,
      ...prefill,
      total_amount: venue ? String(Number(venue.price_per_event)) : '',
    });
    setEditId(null);
    setFormError('');
    setModal('add');
  };

  // Coming from the Availability page ("Book this venue")
  useEffect(() => {
    if (!loading && location.state?.venueId) {
      openAdd({ venue_id: String(location.state.venueId), event_date: location.state.date });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [loading]);

  const openEdit = (b) => {
    setForm({
      venue_id: String(b.venue_id),
      customer_id: String(b.customer_id),
      event_type: b.event_type || '',
      guest_count: String(b.guest_count || ''),
      event_date: b.event_date,
      start_time: b.start_time,
      end_time: b.end_time,
      total_amount: String(Number(b.total_amount)),
      status: b.status,
      special_requests: b.special_requests || '',
    });
    setEditId(b.id);
    setFormError('');
    setModal('edit');
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const selectedVenue = venues.find((v) => String(v.id) === form.venue_id);

  const onVenueChange = (e) => {
    const venue = venues.find((v) => String(v.id) === e.target.value);
    const customer = customers.find((c) => String(c.id) === form.customer_id);
    setForm({
      ...form,
      venue_id: e.target.value,
      // a customer from another branch cannot stay selected
      customer_id: venue && customer && customer.branch_id === venue.branch_id ? form.customer_id : '',
      total_amount: modal === 'add' && venue ? String(Number(venue.price_per_event)) : form.total_amount,
    });
  };

  const venueOptions = venues.filter(
    (v) => v.status === 'available' || String(v.id) === form.venue_id
  );
  const customerOptions = customers.filter(
    (c) => selectedVenue && c.branch_id === selectedVenue.branch_id
  );

  const tooManyGuests = selectedVenue && Number(form.guest_count) > selectedVenue.capacity;

  /* ---------- Live availability check ---------- */
  useEffect(() => {
    if (!modal) {
      setCheck(null);
      return;
    }
    const { venue_id, event_date, start_time, end_time } = form;
    if (!venue_id || !event_date || !start_time || !end_time) {
      setCheck(null);
      return;
    }
    if (end_time <= start_time) {
      setCheck({ state: 'bad', text: 'End time must be after start time' });
      return;
    }

    let cancelled = false;
    setCheck({ state: 'loading', text: 'Checking availability...' });

    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/availability/check', {
          params: { venue_id, date: event_date, start_time, end_time },
        });
        if (cancelled) return;
        // when editing, the booking itself must not count as a clash
        const clashes = (data.conflicts || []).filter((c) => c.id !== editId);

        if (data.reason) {
          setCheck({ state: 'bad', text: data.reason });
        } else if (clashes.length) {
          const times = clashes.map((c) => `${c.start_time} to ${c.end_time}`).join(', ');
          setCheck({ state: 'bad', text: `Already booked: ${times}` });
        } else {
          setCheck({ state: 'ok', text: 'This slot is free. You can book it!' });
        }
      } catch (err) {
        if (!cancelled) setCheck({ state: 'error', text: getError(err) });
      }
    }, 400);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [modal, form.venue_id, form.event_date, form.start_time, form.end_time, editId]);

  /* ---------- Save ---------- */
  const save = async (e) => {
    e.preventDefault();
    setFormError('');
    setSaving(true);

    const payload = {
      venue_id: Number(form.venue_id),
      customer_id: Number(form.customer_id),
      event_type: form.event_type,
      guest_count: Number(form.guest_count),
      event_date: form.event_date,
      start_time: form.start_time,
      end_time: form.end_time,
      status: form.status,
      special_requests: form.special_requests,
      total_amount: form.total_amount === '' ? undefined : Number(form.total_amount),
    };

    try {
      if (modal === 'edit') {
        await api.put(`/bookings/${editId}`, payload);
        flash('Booking updated ✨');
      } else {
        await api.post('/bookings', payload);
        flash('Booking created ✨');
      }
      setModal(null);
      load();
    } catch (err) {
      setFormError(getError(err));
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (booking, status) => {
    try {
      await api.patch(`/bookings/${booking.id}/status`, { status });
      flash(status === 'cancelled' ? `BK-${booking.id} cancelled` : `BK-${booking.id} confirmed ✨`);
      load();
    } catch (err) {
      setPageError(getError(err));
    }
  };

  const cancelBooking = () => {
    const booking = confirm;
    setConfirm(null);
    changeStatus(booking, 'cancelled');
  };

  /* ---------- Filters and counts ---------- */
  const count = (s) => bookings.filter((b) => b.status === s).length;

  const shown = bookings.filter(
    (b) =>
      (statusFilter === 'all' || b.status === statusFilter) &&
      (!dateFilter || b.event_date === dateFilter) &&
      `BK-${b.id} ${b.customer_name} ${b.venue_name} ${b.event_type || ''}`
        .toLowerCase()
        .includes(search.toLowerCase())
  );

  return (
    <>
      <Topbar
        title="Booking Management"
        subtitle={isSuper ? 'All bookings across your branches' : `Bookings of ${user.branch}`}
      />
      {toast && <div className="toast">{toast}</div>}

      <div className="mini-stats">
        <div className="card mini-stat">
          <div className="stat-icon" style={{ background: 'var(--lavender)' }}><CalendarCheck size={22} /></div>
          <div><b>{bookings.length}</b><small>Total bookings</small></div>
        </div>
        <div className="card mini-stat">
          <div className="stat-icon" style={{ background: 'var(--mint)' }}><CheckCircle2 size={22} /></div>
          <div><b>{count('confirmed')}</b><small>Confirmed</small></div>
        </div>
        <div className="card mini-stat">
          <div className="stat-icon" style={{ background: 'var(--peach)' }}><Clock size={22} /></div>
          <div><b>{count('pending')}</b><small>Pending</small></div>
        </div>
        <div className="card mini-stat">
          <div className="stat-icon" style={{ background: 'var(--pink)' }}><XCircle size={22} /></div>
          <div><b>{count('cancelled')}</b><small>Cancelled</small></div>
        </div>
      </div>

      <div className="page-actions">
        <div className="search-box">
          <Search size={17} />
          <input
            placeholder="Search customer, venue or booking ID"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <input
          type="date"
          className="select-filter date-filter"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          title="Filter by event date"
        />
        {dateFilter && (
          <button type="button" className="chip" onClick={() => setDateFilter('')}>Clear date</button>
        )}

        <div className="spacer"></div>
        <button type="button" className="btn btn-primary" onClick={() => openAdd()}>
          <Plus size={17} /> New Booking
        </button>
      </div>

      <div className="chips" style={{ marginBottom: 18, flexWrap: 'wrap' }}>
        {['all', 'pending', 'confirmed', 'cancelled'].map((s) => (
          <button
            key={s}
            type="button"
            className={`chip ${statusFilter === s ? 'active' : ''}`}
            onClick={() => setStatusFilter(s)}
          >
            {cap(s)}
          </button>
        ))}
      </div>

      {pageError && <div className="error-msg">{pageError}</div>}

      {loading ? (
        <div className="card coming"><p>Loading bookings ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No bookings found</h3>
          <p>Try another filter, or create a new booking.</p>
        </div>
      ) : (
        <>
          <p className="result-count">Showing {shown.length} booking{shown.length === 1 ? '' : 's'}</p>

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-scroll">
              <table className="table admin-table">
                <thead>
                  <tr>
                    <th>Booking</th>
                    <th>Customer</th>
                    <th>Venue</th>
                    <th>Date and time</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((b) => (
                    <tr key={b.id} className={b.status === 'cancelled' ? 'row-cancelled' : ''}>
                      <td>
                        <span className="bk-id">BK-{b.id}</span>
                        <span className="bk-sub">{b.event_type} · {b.guest_count} guests</span>
                      </td>
                      <td>
                        <b>{b.customer_name}</b>
                        <span className="bk-sub">{b.customer_phone}</span>
                      </td>
                      <td>
                        {b.venue_name}
                        {isSuper && <span className="bk-sub">{b.branch_name}</span>}
                      </td>
                      <td>
                        {fmtDate(b.event_date)}
                        <span className="bk-sub">{b.start_time} to {b.end_time}</span>
                      </td>
                      <td>{money(b.total_amount)}</td>
                      <td>
                        <span className={`badge badge-${b.status}`}>{cap(b.status)}</span>
                      </td>
                      <td className="bk-actions">
                        {b.status === 'cancelled' ? (
                          <span className="muted-text">—</span>
                        ) : (
                          <>
                            <button type="button" className="icon-btn" title="Edit" onClick={() => openEdit(b)}>
                              <Pencil size={16} />
                            </button>
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                className="icon-btn success"
                                title="Confirm booking"
                                onClick={() => changeStatus(b, 'confirmed')}
                              >
                                <CheckCircle2 size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              className="icon-btn danger"
                              title="Cancel booking"
                              onClick={() => setConfirm(b)}
                            >
                              <XCircle size={16} />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ---------- Create / Edit booking popup ---------- */}
      <Modal
        open={modal !== null}
        title={modal === 'edit' ? `Edit Booking BK-${editId}` : 'Create New Booking'}
        onClose={() => setModal(null)}
        width={680}
      >
        <form onSubmit={save}>
          {formError && <div className="error-msg">{formError}</div>}

          <div className="field-row">
            <div className="field">
              <label>Venue *</label>
              <select value={form.venue_id} onChange={onVenueChange} required>
                <option value="">Select a venue</option>
                {venueOptions.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name}{isSuper ? ` (${v.branch_name})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Customer *</label>
              <select
                value={form.customer_id}
                onChange={set('customer_id')}
                disabled={!selectedVenue}
                required
              >
                <option value="">{selectedVenue ? 'Select a customer' : 'Select a venue first'}</option>
                {customerOptions.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} · {c.phone}</option>
                ))}
              </select>
              {selectedVenue && customerOptions.length === 0 && (
                <div className="field-hint warn">No customers in this branch yet. Register one first.</div>
              )}
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Event type *</label>
              <input
                list="event-types"
                value={form.event_type}
                onChange={set('event_type')}
                placeholder="e.g. Wedding"
                required
              />
              <datalist id="event-types">
                {EVENT_TYPES.map((t) => <option key={t} value={t} />)}
              </datalist>
            </div>

            <div className="field">
              <label>Guests *</label>
              <input
                type="number"
                min="1"
                value={form.guest_count}
                onChange={set('guest_count')}
                placeholder="e.g. 300"
                required
              />
              {selectedVenue && (
                <div className={`field-hint ${tooManyGuests ? 'warn' : ''}`}>
                  {tooManyGuests
                    ? `Too many guests. This venue holds ${selectedVenue.capacity}.`
                    : `This venue holds up to ${selectedVenue.capacity} guests.`}
                </div>
              )}
            </div>
          </div>

          <div className="field-row-3">
            <div className="field">
              <label>Event date *</label>
              <input
                type="date"
                value={form.event_date}
                min={modal === 'add' ? today() : undefined}
                onChange={set('event_date')}
                required
              />
            </div>
            <div className="field">
              <label>Start time *</label>
              <input type="time" value={form.start_time} onChange={set('start_time')} required />
            </div>
            <div className="field">
              <label>End time *</label>
              <input type="time" value={form.end_time} onChange={set('end_time')} required />
            </div>
          </div>

          {check && (
            <div className={`bk-check ${check.state}`}>
              {check.state === 'ok' ? (
                <CheckCircle2 size={18} />
              ) : check.state === 'loading' ? (
                <Clock size={18} />
              ) : (
                <AlertTriangle size={18} />
              )}
              {check.text}
            </div>
          )}

          <div className="field-row">
            <div className="field">
              <label>Total amount (Rs.)</label>
              <input
                type="number"
                min="0"
                value={form.total_amount}
                onChange={set('total_amount')}
                placeholder="Venue price is filled automatically"
              />
            </div>
            <div className="field">
              <label>Status</label>
              <select value={form.status} onChange={set('status')}>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
              </select>
            </div>
          </div>

          <div className="field">
            <label>Special requests</label>
            <textarea
              rows="2"
              value={form.special_requests}
              onChange={set('special_requests')}
              placeholder="Decoration, music, seating plan..."
              maxLength={500}
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-soft" onClick={() => setModal(null)}>Cancel</button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving || tooManyGuests || check?.state === 'bad' || check?.state === 'loading'}
              style={{ opacity: saving || tooManyGuests || check?.state === 'bad' ? 0.6 : 1 }}
            >
              {saving ? 'Saving...' : modal === 'edit' ? 'Save Changes' : 'Create Booking'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ---------- Cancel confirmation ---------- */}
      <Modal open={!!confirm} title="Cancel this booking?" onClose={() => setConfirm(null)} width={450}>
        <p className="confirm-text">
          <b>BK-{confirm?.id}</b> for <b>{confirm?.customer_name}</b> at {confirm?.venue_name} on{' '}
          {confirm && fmtDate(confirm.event_date)} will be cancelled and the time slot becomes free. A cancelled
          booking cannot be opened again. You must create a new one.
        </p>
        <div className="modal-actions">
          <button type="button" className="btn btn-soft" onClick={() => setConfirm(null)}>Keep booking</button>
          <button type="button" className="btn btn-danger" onClick={cancelBooking}>Yes, cancel it</button>
        </div>
      </Modal>
    </>
  );
}