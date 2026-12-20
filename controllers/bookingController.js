const pool = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const { missing } = require('../utils/validate');
const { branchFilter, canAccess } = require('../utils/scope');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}$/;
const todayStr = () => new Date().toLocaleDateString('en-CA'); // YYYY-MM-DD

const fail = (status, message) => {
  const err = new Error(message);
  err.status = status;
  return err;
};

const SELECT = `SELECT k.id, k.branch_id, k.venue_id, k.customer_id, k.event_date,
    TIME_FORMAT(k.start_time, '%H:%i') AS start_time, TIME_FORMAT(k.end_time, '%H:%i') AS end_time,
    k.status, k.total_amount, k.created_at,
    v.name AS venue_name, c.name AS customer_name, c.phone AS customer_phone, b.name AS branch_name,
    d.event_type, d.guest_count, d.special_requests
  FROM bookings k
  JOIN venues v ON v.id = k.venue_id
  JOIN customers c ON c.id = k.customer_id
  JOIN branches b ON b.id = k.branch_id
  LEFT JOIN booking_details d ON d.booking_id = k.id`;

/* ---------- Read ---------- */
exports.getBookings = async (req, res) => {
  const branchId = branchFilter(req);
  let sql = `${SELECT} WHERE 1=1`;
  const params = [];
  if (branchId) { sql += ' AND k.branch_id = ?'; params.push(branchId); }
  if (req.query.status) { sql += ' AND k.status = ?'; params.push(req.query.status); }
  if (req.query.date) { sql += ' AND k.event_date = ?'; params.push(req.query.date); }
  if (req.query.venue_id) { sql += ' AND k.venue_id = ?'; params.push(req.query.venue_id); }
  const [rows] = await pool.query(`${sql} ORDER BY k.event_date DESC, k.start_time`, params);
  res.json(rows);
};

exports.getBooking = async (req, res) => {
  const [rows] = await pool.query(`${SELECT} WHERE k.id = ?`, [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  res.json(rows[0]);
};

/* ---------- Create and Update (same checks) ---------- */
async function saveBooking(req, res, bookingId = null) {
  const miss = missing(req.body, ['venue_id', 'customer_id', 'event_date', 'start_time', 'end_time', 'event_type', 'guest_count']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const { venue_id, customer_id, event_date, start_time, end_time, event_type, guest_count, special_requests, status } = req.body;

  if (!DATE_RE.test(event_date)) return res.status(400).json({ message: 'Date must be YYYY-MM-DD' });
  if (!TIME_RE.test(start_time) || !TIME_RE.test(end_time)) return res.status(400).json({ message: 'Time must be HH:MM' });
  if (end_time <= start_time) return res.status(400).json({ message: 'End time must be after start time' });
  if (!bookingId && event_date < todayStr()) return res.status(400).json({ message: 'You cannot book a past date' });

  const guests = Number(guest_count);
  if (!(guests > 0)) return res.status(400).json({ message: 'Guest count must be more than 0' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let existing = null;
    if (bookingId) {
      const [ex] = await conn.query('SELECT * FROM bookings WHERE id = ? FOR UPDATE', [bookingId]);
      existing = ex[0];
      if (!existing || !canAccess(req, existing.branch_id)) throw fail(404, 'Booking not found');
      if (existing.status === 'cancelled') throw fail(400, 'A cancelled booking cannot be edited');
    }

    const [vRows] = await conn.query('SELECT * FROM venues WHERE id = ?', [venue_id]);
    const venue = vRows[0];
    if (!venue || !canAccess(req, venue.branch_id)) throw fail(404, 'Venue not found');
    if (venue.status !== 'available') throw fail(400, 'This venue is under maintenance');
    if (guests > venue.capacity) throw fail(400, `Guests are more than venue capacity (${venue.capacity})`);

    const [cRows] = await conn.query('SELECT id FROM customers WHERE id = ? AND branch_id = ?', [customer_id, venue.branch_id]);
    if (!cRows.length) throw fail(400, 'Customer not found in this branch');

    // DOUBLE BOOKING CHECK: old.start < new.end AND old.end > new.start
    // FOR UPDATE locks these rows, so two people cannot book the same slot together
    const [clash] = await conn.query(
      `SELECT id FROM bookings
       WHERE venue_id = ? AND event_date = ? AND status <> 'cancelled'
         AND start_time < ? AND end_time > ? AND id <> ?
       FOR UPDATE`,
      [venue_id, event_date, end_time, start_time, bookingId || 0]
    );
    if (clash.length) throw fail(409, 'This venue is already booked for that time');

    const total = req.body.total_amount !== undefined && req.body.total_amount !== ''
      ? Number(req.body.total_amount)
      : Number(venue.price_per_event);

    let id = bookingId;
    if (bookingId) {
      const newStatus = ['pending', 'confirmed'].includes(status) ? status : existing.status;
      await conn.query(
        `UPDATE bookings SET branch_id=?, venue_id=?, customer_id=?, event_date=?, start_time=?, end_time=?, status=?, total_amount=? WHERE id=?`,
        [venue.branch_id, venue_id, customer_id, event_date, start_time, end_time, newStatus, total, bookingId]
      );
    } else {
      const newStatus = ['pending', 'confirmed'].includes(status) ? status : 'pending';
      const [result] = await conn.query(
        `INSERT INTO bookings (branch_id, venue_id, customer_id, event_date, start_time, end_time, status, total_amount, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [venue.branch_id, venue_id, customer_id, event_date, start_time, end_time, newStatus, total, req.user.id]
      );
      id = result.insertId;
    }

    await conn.query(
      `INSERT INTO booking_details (booking_id, event_type, guest_count, special_requests)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE event_type = VALUES(event_type), guest_count = VALUES(guest_count), special_requests = VALUES(special_requests)`,
      [id, event_type, guests, special_requests || null]
    );

    await conn.commit();
    await logActivity(req, bookingId ? 'BOOKING_UPDATED' : 'BOOKING_CREATED', `Booking id: ${id}, venue: ${venue.name}, date: ${event_date}`);

    const [saved] = await pool.query(`${SELECT} WHERE k.id = ?`, [id]);
    res.status(bookingId ? 200 : 201).json(saved[0]);
  } catch (err) {
    await conn.rollback();
    if (err.status) return res.status(err.status).json({ message: err.message });
    throw err;
  } finally {
    conn.release();
  }
}

exports.createBooking = (req, res) => saveBooking(req, res);
exports.updateBooking = (req, res) => saveBooking(req, res, Number(req.params.id));

/* ---------- Confirm or Cancel ---------- */
exports.updateStatus = async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const [rows] = await pool.query('SELECT * FROM bookings WHERE id = ?', [req.params.id]);
  const booking = rows[0];
  if (!booking || !canAccess(req, booking.branch_id)) return res.status(404).json({ message: 'Booking not found' });
  if (booking.status === 'cancelled') return res.status(400).json({ message: 'A cancelled booking cannot be changed. Create a new booking' });

  await pool.query('UPDATE bookings SET status = ? WHERE id = ?', [status, booking.id]);
  await logActivity(req, status === 'cancelled' ? 'BOOKING_CANCELLED' : 'BOOKING_STATUS_CHANGED', `Booking id: ${booking.id} to ${status}`);
  res.json({ message: `Booking ${status}` });
};

/* ---------- Availability ---------- */
// All venues with their bookings for one day
exports.getAvailability = async (req, res) => {
  const { date } = req.query;
  if (!date || !DATE_RE.test(date)) return res.status(400).json({ message: 'date is required (YYYY-MM-DD)' });

  const branchId = branchFilter(req);
  let sql = `SELECT v.id, v.name, v.type, v.capacity, v.status, v.branch_id, b.name AS branch_name
             FROM venues v JOIN branches b ON b.id = v.branch_id WHERE 1=1`;
  const params = [];
  if (branchId) { sql += ' AND v.branch_id = ?'; params.push(branchId); }
  const [venues] = await pool.query(`${sql} ORDER BY v.id`, params);

  let booked = [];
  if (venues.length) {
    [booked] = await pool.query(
      `SELECT k.id, k.venue_id, TIME_FORMAT(k.start_time, '%H:%i') AS start_time,
              TIME_FORMAT(k.end_time, '%H:%i') AS end_time, k.status, c.name AS customer_name
       FROM bookings k JOIN customers c ON c.id = k.customer_id
       WHERE k.event_date = ? AND k.status <> 'cancelled' AND k.venue_id IN (?)
       ORDER BY k.start_time`,
      [date, venues.map((v) => v.id)]
    );
  }

  res.json(venues.map((v) => {
    const slots = booked.filter((b) => b.venue_id === v.id);
    return { ...v, bookings: slots, is_free: slots.length === 0 && v.status === 'available' };
  }));
};

// Quick check for the "Create Booking" form
exports.checkAvailability = async (req, res) => {
  const { venue_id, date, start_time, end_time } = req.query;
  if (!venue_id || !DATE_RE.test(date || '') || !TIME_RE.test(start_time || '') || !TIME_RE.test(end_time || '')) {
    return res.status(400).json({ message: 'venue_id, date, start_time and end_time are required' });
  }
  if (end_time <= start_time) return res.status(400).json({ message: 'End time must be after start time' });

  const [vRows] = await pool.query('SELECT branch_id, status FROM venues WHERE id = ?', [venue_id]);
  if (!vRows.length || !canAccess(req, vRows[0].branch_id)) return res.status(404).json({ message: 'Venue not found' });
  if (vRows[0].status !== 'available') return res.json({ available: false, conflicts: [], reason: 'Venue is under maintenance' });

  const [conflicts] = await pool.query(
    `SELECT id, TIME_FORMAT(start_time, '%H:%i') AS start_time, TIME_FORMAT(end_time, '%H:%i') AS end_time
     FROM bookings
     WHERE venue_id = ? AND event_date = ? AND status <> 'cancelled' AND start_time < ? AND end_time > ?`,
    [venue_id, date, end_time, start_time]
  );
  res.json({ available: conflicts.length === 0, conflicts });
};