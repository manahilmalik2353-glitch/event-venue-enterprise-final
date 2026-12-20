const pool = require('../config/db');

async function writeLog({ userId = null, userName = 'Guest', branchId = null, action, details = '', ip = '' }) {
  try {
    await pool.query(
      'INSERT INTO activity_logs (user_id, user_name, branch_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, userName, branchId, action, details, ip]
    );
  } catch (err) {
    console.error('Log error:', err.message);
  }
}

// Shortcut for logged-in users
const logActivity = (req, action, details = '') =>
  writeLog({
    userId: req.user.id,
    userName: req.user.name,
    branchId: req.user.branchId,
    action,
    details,
    ip: req.ip,
  });

module.exports = { writeLog, logActivity };