import { useEffect, useState } from 'react';
import { Building2, MapPin, CalendarCheck, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import Reveal from '../components/Reveal';
import { useAuth } from '../context/AuthContext';
import api, { getError } from '../api';

const typeImages = {
  wedding_hall: '/images/wedding.jpg',
  conference_hall: '/images/conference.jpg',
  banquet_hall: '/images/banquet.jpg',
  outdoor: '/images/outdoor.jpg',
};

export default function Dashboard() {
  const { user } = useAuth();
  const isSuper = user.role === 'super_admin';

  const [stats, setStats] = useState(null);
  const [venues, setVenues] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/dashboard/stats'), api.get('/venues')])
      .then(([statsRes, venuesRes]) => {
        setStats(statsRes.data);
        setVenues(venuesRes.data.slice(0, 4));
      })
      .catch((err) => setError(getError(err)));
  }, []);

  const title = isSuper ? 'Company Overview' : 'Branch Dashboard';
  const subtitle = `Welcome, ${user.name} · ${user.branch}`;

  if (error) {
    return (
      <>
        <Topbar title={title} subtitle={subtitle} />
        <div className="card coming"><h3>Oops</h3><p>{error}</p></div>
      </>
    );
  }

  if (!stats) {
    return (
      <>
        <Topbar title={title} subtitle={subtitle} />
        <div className="card coming"><p>Loading your dashboard ✨</p></div>
      </>
    );
  }

  return (
    <>
      <Topbar title={title} subtitle={subtitle} />

      {/* ---------- Welcome banner ---------- */}
      <div className="welcome">
        <span className="spark" style={{ top: 24, right: 90, fontSize: 22 }}>✦</span>
        <span className="spark" style={{ top: 80, right: 200, fontSize: 14, animationDelay: '1s' }}>✦</span>
        <span className="spark" style={{ bottom: 28, right: 140, fontSize: 18, animationDelay: '2s' }}>✦</span>
        <small>GrandVenues Management</small>
        <h2>
          Every celebration, <span className="shine" style={{ fontFamily: "'Cormorant Garamond', serif", fontStyle: 'italic' }}>beautifully managed</span>
        </h2>
        <p>
          {isSuper
            ? 'See all your branches, venues and bookings in one elegant place.'
            : 'Track your branch venues, bookings and upcoming events with ease.'}
        </p>
      </div>

      {/* ---------- Stat cards ---------- */}
      <div className="stats-grid">
        {isSuper && (
          <Reveal delay={0}>
            <StatCard title="Total Branches" end={stats.totalBranches} icon={Building2} color="var(--pink)" />
          </Reveal>
        )}
        <Reveal delay={120}>
          <StatCard title="Total Venues" end={stats.totalVenues} icon={MapPin} color="var(--lavender)" />
        </Reveal>
        <Reveal delay={240}>
          <StatCard title="Bookings This Month" end={stats.bookingsThisMonth} icon={CalendarCheck} color="var(--mint)" />
        </Reveal>
        <Reveal delay={360}>
          <StatCard title="Booked Value This Month" end={stats.revenue / 1000000} decimals={2} prefix="Rs. " suffix="M" icon={Wallet} color="var(--peach)" />
        </Reveal>
      </div>

      {/* ---------- Chart + upcoming ---------- */}
      <div className="grid-2">
        <Reveal>
          <div className="card" style={{ height: '100%' }}>
            <h3 className="section-title">Bookings per Month</h3>
            <div style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.monthlyBookings}>
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#c9a24b" />
                      <stop offset="100%" stopColor="#7b1830" />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip cursor={{ fill: '#fbf6ea' }} />
                  <Bar dataKey="bookings" fill="url(#barGrad)" radius={[10, 10, 0, 0]} animationDuration={1800} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="card" style={{ height: '100%' }}>
            <h3 className="section-title">Upcoming Events</h3>
            {stats.upcomingEvents.length === 0 && <p style={{ color: 'var(--muted)' }}>No upcoming events yet.</p>}
            {stats.upcomingEvents.map((e) => (
              <div className="upcoming-item" key={e.id}>
                <div className="date-box">{e.day}<br /><small>{e.month}</small></div>
                <div>
                  <b>{e.title}</b><br />
                  <small>{e.venue}</small>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>

      {/* ---------- Venues ---------- */}
      <Reveal>
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 className="section-title">Our Venues</h3>
          <div className="pop-grid">
            {venues.map((v) => (
              <div className="pop-card" key={v.id}>
                <div className="pop-bg" style={{ backgroundImage: `url(${typeImages[v.type]})` }}></div>
                <div className="pop-info">
                  <b>{v.name}</b>
                  <small>Capacity {v.capacity} · {v.branch_name}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ---------- Recent bookings ---------- */}
      <Reveal>
        <div className="card">
          <h3 className="section-title">Recent Bookings</h3>
          <table className="table">
            <thead>
              <tr><th>ID</th><th>Customer</th><th>Venue</th><th>Date</th><th>Status</th></tr>
            </thead>
            <tbody>
              {stats.recentBookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.customer}</td>
                  <td>{b.venue}</td>
                  <td>{b.date}</td>
                  <td><span className={`badge badge-${b.status.toLowerCase()}`}>{b.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Reveal>
    </>
  );
}