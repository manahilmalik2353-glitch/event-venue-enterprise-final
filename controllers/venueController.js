const pool = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const { missing } = require('../utils/validate');
const { branchFilter, canAccess, targetBranch } = require('../utils/scope');

const TYPES = ['wedding_hall', 'conference_hall', 'banquet_hall', 'outdoor'];

function checkFields(body) {
  const miss = missing(body, ['name', 'type', 'capacity', 'price_per_event']);
  if (miss.length) return `Missing: ${miss.join(', ')}`;
  if (!TYPES.includes(body.type)) return 'Invalid venue type';
  if (!(Number(body.capacity) > 0)) return 'Capacity must be more than 0';
  if (!(Number(body.price_per_event) >= 0)) return 'Price cannot be negative';
  if (body.status && !['available', 'maintenance'].includes(body.status)) return 'Invalid status';
  return null;
}

exports.getVenues = async (req, res) => {
  const branchId = branchFilter(req);
  let sql = `SELECT v.*, b.name AS branch_name FROM venues v JOIN branches b ON b.id = v.branch_id WHERE 1=1`;
  const params = [];
  if (branchId) { sql += ' AND v.branch_id = ?'; params.push(branchId); }
  if (req.query.type) { sql += ' AND v.type = ?'; params.push(req.query.type); }
  const [rows] = await pool.query(`${sql} ORDER BY v.id DESC`, params);
  res.json(rows);
};

exports.getVenue = async (req, res) => {
  const [rows] = await pool.query(
    'SELECT v.*, b.name AS branch_name FROM venues v JOIN branches b ON b.id = v.branch_id WHERE v.id = ?',
    [req.params.id]
  );
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Venue not found' });
  }
  res.json(rows[0]);
};

exports.createVenue = async (req, res) => {
  const error = checkFields(req.body);
  if (error) return res.status(400).json({ message: error });

  const branchId = targetBranch(req);
  if (!branchId) return res.status(400).json({ message: 'branch_id is required' });
  const [branch] = await pool.query("SELECT id FROM branches WHERE id = ? AND status = 'active'", [branchId]);
  if (!branch.length) return res.status(404).json({ message: 'Active branch not found' });

  const { name, type, capacity, price_per_event, description } = req.body;
  const [result] = await pool.query(
    'INSERT INTO venues (branch_id, name, type, capacity, price_per_event, description) VALUES (?, ?, ?, ?, ?, ?)',
    [branchId, name, type, capacity, price_per_event, description || null]
  );
  await logActivity(req, 'VENUE_CREATED', `Venue: ${name}`);
  res.status(201).json({ id: result.insertId, message: 'Venue added' });
};

exports.updateVenue = async (req, res) => {
  const error = checkFields(req.body);
  if (error) return res.status(400).json({ message: error });

  const [rows] = await pool.query('SELECT branch_id FROM venues WHERE id = ?', [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Venue not found' });
  }

  const { name, type, capacity, price_per_event, description, status } = req.body;
  await pool.query(
    'UPDATE venues SET name=?, type=?, capacity=?, price_per_event=?, description=?, status=COALESCE(?, status) WHERE id=?',
    [name, type, capacity, price_per_event, description || null, status || null, req.params.id]
  );
  await logActivity(req, 'VENUE_UPDATED', `Venue id: ${req.params.id}`);
  res.json({ message: 'Venue updated' });
};

exports.deleteVenue = async (req, res) => {
  const [rows] = await pool.query('SELECT branch_id, name FROM venues WHERE id = ?', [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Venue not found' });
  }
  try {
    await pool.query('DELETE FROM venues WHERE id = ?', [req.params.id]);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ message: 'This venue has bookings. Set it to maintenance instead' });
    }
    throw err;
  }
  await logActivity(req, 'VENUE_DELETED', `Venue: ${rows[0].name}`);
  res.json({ message: 'Venue deleted' });
};