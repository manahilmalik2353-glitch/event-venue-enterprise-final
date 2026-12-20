const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const { logActivity } = require('../utils/logActivity');
const { missing, isEmail } = require('../utils/validate');
const { branchFilter, canAccess, targetBranch } = require('../utils/scope');

const SELECT = `SELECT u.id, u.name, u.email, u.is_active, u.branch_id, b.name AS branch_name,
    r.name AS role, u.created_at
  FROM users u
  JOIN roles r ON r.id = u.role_id
  LEFT JOIN branches b ON b.id = u.branch_id`;

async function findByRole(id, role) {
  const [rows] = await pool.query(`${SELECT} WHERE u.id = ? AND r.name = ?`, [id, role]);
  return rows[0];
}

async function applyUpdate(id, body) {
  const sets = [];
  const vals = [];
  if (body.name) { sets.push('name = ?'); vals.push(body.name); }
  if (body.branch_id) { sets.push('branch_id = ?'); vals.push(body.branch_id); }
  if (typeof body.is_active === 'boolean') { sets.push('is_active = ?'); vals.push(body.is_active); }
  if (body.password) {
    sets.push('password_hash = ?', 'failed_attempts = 0', 'locked_until = NULL');
    vals.push(await bcrypt.hash(body.password, 10));
  }
  if (!sets.length) return false;
  await pool.query(`UPDATE users SET ${sets.join(', ')} WHERE id = ?`, [...vals, id]);
  return true;
}

async function createAccount(req, res, roleName, branchId, logAction) {
  const miss = missing(req.body, ['name', 'email', 'password']);
  if (miss.length) return res.status(400).json({ message: `Missing: ${miss.join(', ')}` });

  const { name, email, password } = req.body;
  if (!isEmail(email)) return res.status(400).json({ message: 'Invalid email' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
  if (!branchId) return res.status(400).json({ message: 'branch_id is required' });

  const [branch] = await pool.query("SELECT id FROM branches WHERE id = ? AND status = 'active'", [branchId]);
  if (!branch.length) return res.status(404).json({ message: 'Active branch not found' });

  const hash = await bcrypt.hash(password, 10); // never store the real password
  try {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, role_id, branch_id)
       VALUES (?, ?, ?, (SELECT id FROM roles WHERE name = ?), ?)`,
      [name, email, hash, roleName, branchId]
    );
    await logActivity(req, logAction, `${name} (${email})`);
    res.status(201).json({ id: result.insertId, message: 'Account created' });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'This email is already used' });
    throw err;
  }
}

/* ---------- Branch Admins (Super Admin only) ---------- */
exports.getBranchAdmins = async (req, res) => {
  const [rows] = await pool.query(`${SELECT} WHERE r.name = 'branch_admin' ORDER BY u.id DESC`);
  res.json(rows);
};

exports.createBranchAdmin = (req, res) =>
  createAccount(req, res, 'branch_admin', Number(req.body.branch_id), 'BRANCH_ADMIN_CREATED');

exports.updateBranchAdmin = async (req, res) => {
  const target = await findByRole(req.params.id, 'branch_admin');
  if (!target) return res.status(404).json({ message: 'Branch admin not found' });
  if (req.body.password && req.body.password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  if (!(await applyUpdate(target.id, req.body))) return res.status(400).json({ message: 'Nothing to update' });

  await logActivity(req, 'BRANCH_ADMIN_UPDATED', `User id: ${target.id}`);
  res.json({ message: 'Branch admin updated' });
};

/* ---------- Branch Users (Branch Admin: own branch only) ---------- */
exports.getUsers = async (req, res) => {
  const branchId = branchFilter(req);
  let sql = `${SELECT} WHERE r.name = 'branch_user'`;
  const params = [];
  if (branchId) { sql += ' AND u.branch_id = ?'; params.push(branchId); }
  const [rows] = await pool.query(`${sql} ORDER BY u.id DESC`, params);
  res.json(rows);
};

exports.createUser = (req, res) =>
  createAccount(req, res, 'branch_user', targetBranch(req), 'USER_CREATED');

exports.updateUser = async (req, res) => {
  const target = await findByRole(req.params.id, 'branch_user');
  if (!target || !canAccess(req, target.branch_id)) {
    return res.status(404).json({ message: 'User not found' });
  }
  if (req.body.password && req.body.password.length < 8) {
    return res.status(400).json({ message: 'Password must be at least 8 characters' });
  }
  // A branch admin can never move a user to another branch
  const body = req.user.role === 'super_admin' ? req.body : { ...req.body, branch_id: undefined };
  if (!(await applyUpdate(target.id, body))) return res.status(400).json({ message: 'Nothing to update' });

  await logActivity(req, 'USER_UPDATED', `User id: ${target.id}`);
  res.json({ message: 'User updated' });
};