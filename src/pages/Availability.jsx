import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Heart, Briefcase, UtensilsCrossed, Trees, Users, CalendarCheck,
  CheckCircle2, Wrench, CalendarDays,
} from 'lucide-react';
import Topbar from '../components/Topbar';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';
import '../styles/bookings.css';

const TYPES = {
  wedding_hall: { label: 'Wedding Hall', icon: Heart },
  conference_hall: { label: 'Conference Hall', icon: Briefcase },
  banquet_hall: { label: 'Banquet Hall', icon: UtensilsCrossed },
  outdoor: { label: 'Outdoor Space', icon: Trees },
};

// The timeline shows 6 AM to midnight
const DAY_START = 6 * 60;
const DAY_END = 24 * 60;
const toMinutes = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};
const percent = (t) =>
  Math.min(100, Math.max(0, ((toMinutes(t) - DAY_START) / (DAY_END - DAY_START)) * 100));

const today = () => new Date().toLocaleDateString('en-CA');

export default function Availability() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';
  const navigate = useNavigate();

  const [date, setDate] = useState(today());
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [branchFilter, setBranchFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    api
      .get('/availability', { params: { date } })
      .then(({ data }) => {
        setVenues(data);
        setError('');
      })
      .catch((err) => setError(getError(err)))
      .finally(() => setLoading(false));
  }, [date]);

  const shiftDay = (n) => {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + n);
    setDate(d.toLocaleDateString('en-CA'));
  };

  const niceDate = new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  const branchOptions = [...new Map(venues.map((v) => [v.branch_id, v.branch_name])).entries()];
  const shown = venues.filter((v) => branchFilter === 'all' || String(v.branch_id) === branchFilter);

  const freeCount = shown.filter((v) => v.is_free).length;
  const maintCount = shown.filter((v) => v.status === 'maintenance').length;
  const bookedCount = shown.length - freeCount - maintCount;
  const isPast = date < today();

  const statusOf = (v) => {
    if (v.status === 'maintenance') return { text: 'Maintenance', cls: 'badge-pending' };
    if (v.bookings.length) return { text: 'Booked', cls: 'badge-cancelled' };
    return { text: 'Free', cls: 'badge-confirmed' };
  };

  return (
    <>
      <Topbar
        title="Venue Availability"
        subtitle={isSuper ? 'See which venues are free on any day' : `Venues of ${user.branch}`}
      />

      <div className="av-nav">
        <button type="button" className="av-arrow" onClick={() => shiftDay(-1)} title="Previous day">
          <ChevronLeft size={20} />
        </button>
        <div className="av-date-text">
          <b>{niceDate}</b>
          <small>
            {freeCount} free · {bookedCount} booked · {maintCount} under maintenance
          </small>
        </div>
        <button type="button" className="av-arrow" onClick={() => shiftDay(1)} title="Next day">
          <ChevronRight size={20} />
        </button>

        <input
          type="date"
          className="select-filter"
          value={date}
          onChange={(e) => e.target.value && setDate(e.target.value)}
        />
        <button type="button" className="chip" onClick={() => setDate(today())}>Today</button>

        {isSuper && (
          <select className="select-filter" value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)}>
            <option value="all">All branches</option>
            {branchOptions.map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>
        )}
      </div>

      {error && <div className="error-msg">{error}</div>}

      {loading ? (
        <div className="card coming"><p>Checking venues ✨</p></div>
      ) : shown.length === 0 ? (
        <div className="card coming">
          <h3>No venues found</h3>
          <p>Add venues first, then you can check their availability here.</p>
        </div>
      ) : (
        <div className="av-grid">
          {shown.map((v) => {
            const t = TYPES[v.type];
            const st = statusOf(v);
            return (
              <div className={`card av-card ${v.status === 'maintenance' ? 'maint' : ''}`} key={v.id}>
                <div className="av-head">
                  <div className="av-icon"><t.icon size={22} /></div>
                  <div>
                    <h3>{v.name}</h3>
                    <small>
                      {t.label} · <Users size={11} style={{ verticalAlign: '-1px' }} /> {v.capacity}
                      {isSuper ? ` · ${v.branch_name}` : ''}
                    </small>
                  </div>
                  <span className={`badge ${st.cls}`}>{st.text}</span>
                </div>

                {/* Day timeline */}
                <div className="av-bar">
                  {v.bookings.map((b) => (
                    <div
                      key={b.id}
                      className={`av-slot ${b.status}`}
                      style={{
                        left: `${percent(b.start_time)}%`,
                        width: `${percent(b.end_time) - percent(b.start_time)}%`,
                      }}
                      title={`${b.start_time} to ${b.end_time} · ${b.customer_name}`}
                    ></div>
                  ))}
                </div>
                <div className="av-ticks">
                  <span style={{ left: '0%' }}>06:00</span>
                  <span style={{ left: '33.33%' }}>12:00</span>
                  <span style={{ left: '66.66%' }}>18:00</span>
                  <span style={{ left: '100%' }}>24:00</span>
                </div>

                {v.status === 'maintenance' ? (
                  <div className="av-free" style={{ background: 'var(--peach)', color: '#9a5a1f' }}>
                    <Wrench size={15} style={{ verticalAlign: '-3px' }} /> This venue is under maintenance
                  </div>
                ) : v.bookings.length === 0 ? (
                  <div className="av-free">
                    <CheckCircle2 size={15} style={{ verticalAlign: '-3px' }} /> Free all day
                  </div>
                ) : (
                  <div className="av-list">
                    {v.bookings.map((b) => (
                      <div className="av-item" key={b.id}>
                        <CalendarDays size={15} color="var(--gold)" />
                        <b>{b.start_time} to {b.end_time}</b>
                        <span>{b.customer_name}</span>
                        <span className={`badge badge-${b.status}`}>
                          {b.status.charAt(0).toUpperCase() + b.status.slice(1)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {v.status === 'available' && !isPast && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => navigate('/bookings', { state: { venueId: v.id, date } })}
                  >
                    <CalendarCheck size={16} /> Book this venue
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}