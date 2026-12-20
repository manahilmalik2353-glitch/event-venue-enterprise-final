const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { writeLog } = require('../utils/logActivity');

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const [rows] = await pool.query(
    `SELECT u.*, r.name AS role, b.name AS branch_name, b.status AS branch_status,
            (u.locked_until IS NOT NULL AND u.locked_until > NOW()) AS is_locked
     FROM users u
     JOIN roles r ON r.id = u.role_id
     LEFT JOIN branches b ON b.id = u.branch_id
     WHERE u.email = ?`,
    [email]
  );
  const user = rows[0];

  // Same message for wrong email and wrong password (does not help attackers)
  if (!user) {
    await writeLog({ userName: email, action: 'LOGIN_FAILED', details: 'Unknown email', ip });
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  if (user.is_locked) {
    await writeLog({ userId: user.id, userName: user.name, branchId: user.branch_id, action: 'LOGIN_BLOCKED', details: 'Account is locked', ip });
    return res.status(423).json({ message: `Account locked. Try again after ${LOCK_MINUTES} minutes` });
  }

  if (!user.is_active || user.branch_status === 'inactive') {
    return res.status(403).json({ message: 'This account is disabled' });
  }

  const ok = await bcrypt.compare(password, user.password_hash);

  if (!ok) {
    const attempts = user.failed_attempts + 1;
    if (attempts >= MAX_ATTEMPTS) {
      await pool.query(
        'UPDATE users SET failed_attempts = 0, locked_until = DATE_ADD(NOW(), INTERVAL ? MINUTE) WHERE id = ?',
        [LOCK_MINUTES, user.id]
      );
      await writeLog({ userId: user.id, userName: user.name, branchId: user.branch_id, action: 'ACCOUNT_LOCKED', details: `${MAX_ATTEMPTS} wrong passwords`, ip });
      return res.status(423).json({ message: `Too many wrong attempts. Account locked for ${LOCK_MINUTES} minutes` });
    }
    await pool.query('UPDATE users SET failed_attempts = ? WHERE id = ?', [attempts, user.id]);
    await writeLog({ userId: user.id, userName: user.name, branchId: user.branch_id, action: 'LOGIN_FAILED', details: `Wrong password (${attempts}/${MAX_ATTEMPTS})`, ip });
    return res.status(401).json({ message: 'Wrong email or password' });
  }

  await pool.query('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?', [user.id]);

  const token = jwt.sign(
    { id: user.id, name: user.name, role: user.role, branchId: user.branch_id },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  await writeLog({ userId: user.id, userName: user.name, branchId: user.branch_id, action: 'LOGIN_SUCCESS', ip });

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      branchId: user.branch_id,
      branch: user.branch_name || 'All Branches',
    },
  });
};


// ==================================================
// GET MY PROFILE
// GET /api/me
// ==================================================

exports.getMe = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT
       u.id,
       u.name,
       u.email,
       u.phone,
       u.branch_id AS branchId,
       r.name AS role,
       b.name AS branch
     FROM users u
     JOIN roles r ON r.id = u.role_id
     LEFT JOIN branches b ON b.id = u.branch_id
     WHERE u.id = ?`,
    [req.user.id]
  );

  if (!rows.length) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const user = rows[0];

  res.json({
    user: {
      ...user,
      phone: user.phone || '',
      branch: user.branch || 'All Branches',
    },
  });
};


// ==================================================
// UPDATE MY PROFILE
// PUT /api/me
// ==================================================

exports.updateMe = async (req, res) => {
  const name = String(req.body.name || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const phone = String(req.body.phone || '').trim();

  if (!name || !email || !phone) {
    return res.status(400).json({
      message: 'Name, email and phone number are required.',
    });
  }

  if (name.length > 100 || email.length > 100 || phone.length > 20) {
    return res.status(400).json({
      message: 'One or more fields exceed the allowed length.',
    });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({
      message: 'Please enter a valid email address.',
    });
  }

  try {
    const [result] = await pool.query(
      `UPDATE users
       SET name = ?, email = ?, phone = ?
       WHERE id = ?`,
      [name, email, phone, req.user.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await writeLog({
      userId: req.user.id,
      userName: name,
      branchId: req.user.branchId,
      action: 'PROFILE_UPDATED',
      details: 'User updated personal information',
      ip: req.ip,
    });

    res.json({
      message: 'Profile updated successfully.',
      user: {
        id: req.user.id,
        name,
        email,
        phone,
        role: req.user.role,
        branchId: req.user.branchId,
      },
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        message: 'This email address is already being used.',
      });
    }

    throw error;
  }
};


// ==================================================
// CHANGE PASSWORD
// PUT /api/me/password
// ==================================================

exports.changePassword = async (req, res) => {
  const { current, next } = req.body;

  if (!current || !next) {
    return res.status(400).json({
      message: 'Current password and new password are required.',
    });
  }

  if (next.length < 8) {
    return res.status(400).json({
      message: 'New password must contain at least 8 characters.',
    });
  }

  if (current === next) {
    return res.status(400).json({
      message: 'New password must be different from your current password.',
    });
  }

  const [rows] = await pool.query(
    'SELECT password_hash FROM users WHERE id = ?',
    [req.user.id]
  );

  if (!rows.length) {
    return res.status(404).json({ message: 'User not found.' });
  }

  const validPassword = await bcrypt.compare(
    current,
    rows[0].password_hash
  );

  if (!validPassword) {
    return res.status(401).json({
      message: 'Your current password is incorrect.',
    });
  }

  const passwordHash = await bcrypt.hash(next, 10);

  await pool.query(
    'UPDATE users SET password_hash = ? WHERE id = ?',
    [passwordHash, req.user.id]
  );

  await writeLog({
    userId: req.user.id,
    userName: req.user.name,
    branchId: req.user.branchId,
    action: 'PASSWORD_CHANGED',
    details: 'User changed their password',
    ip: req.ip,
  });

  res.json({
    message: 'Password changed successfully.',
  });
};
