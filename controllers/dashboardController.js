const pool = require('../config/db');
const { branchFilter } = require('../utils/scope');

exports.getStats = async (req, res) => {
  const branchId = branchFilter(req);
  const bw = branchId ? ' AND k.branch_id = ?' : '';
  const bp = branchId ? [branchId] : [];

  const [[branches]] = await pool.query("SELECT COUNT(*) AS total FROM branches WHERE status = 'active'");
  const [[venues]] = await pool.query(
    `SELECT COUNT(*) AS total FROM venues WHERE 1=1 ${branchId ? 'AND branch_id = ?' : ''}`, bp
  );

  const [[month]] = await pool.query(
    `SELECT COUNT(*) AS total, COALESCE(SUM(k.total_amount), 0) AS revenue
     FROM bookings k
     WHERE k.status <> 'cancelled'
       AND YEAR(k.event_date) = YEAR(CURDATE()) AND MONTH(k.event_date) = MONTH(CURDATE())${bw}`, bp
  );

  const [monthly] = await pool.query(
    `SELECT DATE_FORMAT(k.event_date, '%Y-%m') AS ym, DATE_FORMAT(k.event_date, '%b') AS month, COUNT(*) AS bookings
     FROM bookings k
     WHERE k.status <> 'cancelled'
       AND k.event_date >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 5 MONTH)
       AND k.event_date < DATE_ADD(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 1 MONTH)${bw}
     GROUP BY ym, month ORDER BY ym`, bp
  );

  const [upcoming] = await pool.query(
    `SELECT k.id, DATE_FORMAT(k.event_date, '%d') AS day, DATE_FORMAT(k.event_date, '%b') AS month,
            CONCAT(c.name, ' · ', COALESCE(d.event_type, 'Event')) AS title, v.name AS venue
     FROM bookings k
     JOIN venues v ON v.id = k.venue_id
     JOIN customers c ON c.id = k.customer_id
     LEFT JOIN booking_details d ON d.booking_id = k.id
     WHERE k.status <> 'cancelled' AND k.event_date >= CURDATE()${bw}
     ORDER BY k.event_date, k.start_time LIMIT 5`, bp
  );

  const [recent] = await pool.query(
    `SELECT k.id, c.name AS customer, v.name AS venue, k.event_date AS date, k.status
     FROM bookings k
     JOIN venues v ON v.id = k.venue_id
     JOIN customers c ON c.id = k.customer_id
     WHERE 1=1${bw}
     ORDER BY k.id DESC LIMIT 5`, bp
  );

  res.json({
    totalBranches: branches.total,
    totalVenues: venues.total,
    bookingsThisMonth: month.total,
    revenue: Number(month.revenue),
    monthlyBookings: monthly,
    upcomingEvents: upcoming,
    recentBookings: recent.map((r) => ({
      id: `BK-${r.id}`,
      customer: r.customer,
      venue: r.venue,
      date: r.date,
      status: r.status.charAt(0).toUpperCase() + r.status.slice(1),
    })),
  });
};