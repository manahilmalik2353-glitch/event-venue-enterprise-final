const pool = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const { missing, isEmail } = require('../utils/validate');
const { branchFilter, canAccess, targetBranch } = require('../utils/scope');

exports.getCustomers = async (req, res) => {
  const branchId = branchFilter(req);
  let sql = `SELECT c.*, b.name AS branch_name FROM customers c JOIN branches b ON b.id = c.branch_id WHERE 1=1`;
  const params = [];
  if (branchId) { sql += ' AND c.branch_id = ?'; params.push(branchId); }
  if (req.query.q) {
    sql += ' AND (c.name LIKE ? OR c.phone LIKE ? OR c.email LIKE ?)';
    const like = `%${req.query.q}%`;
    params.push(like, like, like);
  }
  const [rows] = await pool.query(`${sql} ORDER BY c.id DESC`, params);
  res.json(rows);
};

exports.createCustomer = async (req, res) => {
  const miss = missing(req.body, ['name', 'phone']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const { name, phone, email, address } = req.body;
  if (email && !isEmail(email)) return res.status(400).json({ message: 'Invalid email' });

  const branchId = targetBranch(req);
  if (!branchId) return res.status(400).json({ message: 'branch_id is required' });

  const [result] = await pool.query(
    'INSERT INTO customers (branch_id, name, phone, email, address) VALUES (?, ?, ?, ?, ?)',
    [branchId, name, phone, email || null, address || null]
  );
  await logActivity(req, 'CUSTOMER_CREATED', `Customer: ${name}`);
  res.status(201).json({ id: result.insertId, message: 'Customer registered' });
};

exports.updateCustomer = async (req, res) => {
  const miss = missing(req.body, ['name', 'phone']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const [rows] = await pool.query('SELECT branch_id FROM customers WHERE id = ?', [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Customer not found' });
  }

  const { name, phone, email, address } = req.body;
  if (email && !isEmail(email)) return res.status(400).json({ message: 'Invalid email' });

  await pool.query(
    'UPDATE customers SET name=?, phone=?, email=?, address=? WHERE id=?',
    [name, phone, email || null, address || null, req.params.id]
  );
  await logActivity(req, 'CUSTOMER_UPDATED', `Customer id: ${req.params.id}`);
  res.json({ message: 'Customer updated' });
};

exports.deleteCustomer = async (req, res) => {
  const [rows] = await pool.query('SELECT branch_id, name FROM customers WHERE id = ?', [req.params.id]);
  if (!rows.length || !canAccess(req, rows[0].branch_id)) {
    return res.status(404).json({ message: 'Customer not found' });
  }
  try {
    await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      return res.status(409).json({ message: 'This customer has bookings and cannot be deleted' });
    }
    throw err;
  }
  await logActivity(req, 'CUSTOMER_DELETED', `Customer: ${rows[0].name}`);
  res.json({ message: 'Customer deleted' });
};