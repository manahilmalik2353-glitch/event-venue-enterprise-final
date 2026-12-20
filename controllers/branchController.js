const pool = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const { missing, isEmail } = require('../utils/validate');
const { canAccess } = require('../utils/scope');

exports.getBranches = async (req, res) => {
  let sql = `SELECT b.*,
      (SELECT COUNT(*) FROM venues v WHERE v.branch_id = b.id) AS venues_count,
      (SELECT COUNT(*) FROM bookings k WHERE k.branch_id = b.id) AS bookings_count
    FROM branches b`;
  const params = [];

  if (req.user.role !== 'super_admin') {
    sql += ' WHERE b.id = ?';
    params.push(req.user.branchId);
  }
  sql += ' ORDER BY b.id';

  const [rows] = await pool.query(sql, params);
  res.json(rows);
};

exports.getBranch = async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM branches WHERE id = ?', [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].id)) {
    return res.status(404).json({ message: 'Branch not found' });
  }
  res.json(rows[0]);
};

exports.createBranch = async (req, res) => {
  const miss = missing(req.body, ['name', 'city']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const { name, city, address, phone, email } = req.body;
  if (email && !isEmail(email)) return res.status(400).json({ message: 'Invalid email' });

  const [result] = await pool.query(
    'INSERT INTO branches (name, city, address, phone, email) VALUES (?, ?, ?, ?, ?)',
    [name, city, address || null, phone || null, email || null]
  );
  await logActivity(req, 'BRANCH_CREATED', `Branch: ${name}`);
  res.status(201).json({ id: result.insertId, message: 'Branch created' });
};

exports.updateBranch = async (req, res) => {
  const miss = missing(req.body, ['name', 'city']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const { name, city, address, phone, email, status } = req.body;
  if (status && !['active', 'inactive'].includes(status)) {
    return res.status(400).json({ message: 'Status must be active or inactive' });
  }
  if (email && !isEmail(email)) return res.status(400).json({ message: 'Invalid email' });

  const [result] = await pool.query(
    'UPDATE branches SET name=?, city=?, address=?, phone=?, email=?, status=COALESCE(?, status) WHERE id=?',
    [name, city, address || null, phone || null, email || null, status || null, req.params.id]
  );
  if (!result.affectedRows) return res.status(404).json({ message: 'Branch not found' });

  await logActivity(req, 'BRANCH_UPDATED', `Branch id: ${req.params.id}`);
  res.json({ message: 'Branch updated' });
};

// We do not delete branches (old bookings need them). We make them inactive.
exports.deleteBranch = async (req, res) => {
  const [result] = await pool.query("UPDATE branches SET status = 'inactive' WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Branch not found' });

  await logActivity(req, 'BRANCH_DEACTIVATED', `Branch id: ${req.params.id}`);
  res.json({ message: 'Branch deactivated' });
};