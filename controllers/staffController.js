
const pool = require('../config/db');
const { branchFilter, targetBranch, canAccess } = require('../utils/scope');
const { logActivity } = require('../utils/logActivity');

/* =========================================
   STAFF MANAGEMENT
========================================= */

async function findStaff(req, id) {
  const [rows] = await pool.query(
    `SELECT
       id,
       branch_id AS branchId,
       name,
       email,
       phone,
       position,
       status
     FROM staff
     WHERE id = ?`,
    [id]
  );

  const member = rows[0];

  if (!member || !canAccess(req, member.branchId)) {
    return null;
  }

  return member;
}

// GET /api/staff
exports.getStaff = async (req, res) => {
  const where = [];
  const params = [];

  const branch = branchFilter(req);

  if (branch) {
    where.push('branch_id = ?');
    params.push(branch);
  }

  if (req.query.status) {
    where.push('status = ?');
    params.push(req.query.status);
  }

  if (req.query.search) {
    const search = `%${req.query.search}%`;
    where.push('(name LIKE ? OR email LIKE ? OR position LIKE ?)');
    params.push(search, search, search);
  }

  const [rows] = await pool.query(
    `SELECT
       id,
       branch_id AS branchId,
       name,
       email,
       phone,
       position,
       status
     FROM staff
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY name`,
    params
  );

  res.json(rows);
};

// GET /api/staff/:id
exports.getStaffById = async (req, res) => {
  const member = await findStaff(req, req.params.id);

  if (!member) {
    return res.status(404).json({ message: 'Staff member not found.' });
  }

  res.json(member);
};

// POST /api/staff
exports.createStaff = async (req, res) => {
  const branchId = targetBranch(req);

  if (!branchId) {
    return res.status(400).json({
      message: 'Select a branch for this staff member.'
    });
  }

  const {
    name,
    email,
    phone,
    position,
    status = 'active'
  } = req.body;

  const [result] = await pool.query(
    `INSERT INTO staff
     (branch_id, name, email, phone, position, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [branchId, name, email, phone, position, status]
  );

  await logActivity(
    req,
    'CREATE_STAFF',
    `Added staff member "${name}" (ID ${result.insertId})`
  );

  res.status(201).json(await findStaff(req, result.insertId));
};

// PUT /api/staff/:id
exports.updateStaff = async (req, res) => {
  const existing = await findStaff(req, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: 'Staff member not found.' });
  }

  const {
    name,
    email,
    phone,
    position,
    status = existing.status
  } = req.body;

  await pool.query(
    `UPDATE staff
     SET name = ?, email = ?, phone = ?, position = ?, status = ?
     WHERE id = ?`,
    [name, email, phone, position, status, existing.id]
  );

  await logActivity(
    req,
    'UPDATE_STAFF',
    `Updated staff member "${name}" (ID ${existing.id})`
  );

  res.json(await findStaff(req, existing.id));
};

// DELETE /api/staff/:id
exports.deleteStaff = async (req, res) => {
  const existing = await findStaff(req, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: 'Staff member not found.' });
  }

  const [[used]] = await pool.query(
    'SELECT COUNT(*) AS total FROM staff_assignments WHERE staff_id = ?',
    [existing.id]
  );

  if (used.total > 0) {
    return res.status(409).json({
      message: 'This staff member has assignments. Set the staff member to inactive instead of deleting.'
    });
  }

  await pool.query(
    'DELETE FROM staff WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_STAFF',
    `Deleted staff member "${existing.name}" (ID ${existing.id})`
  );

  res.json({ message: 'Staff member deleted.' });
}


/* =========================================
   STAFF ASSIGNMENTS
========================================= */

async function findAssignment(req, id) {
  const [rows] = await pool.query(
    `SELECT
       id,
       branch_id AS branchId,
       staff_id AS staffId,
       booking_id AS bookingId,
       role,
       assignment_date AS date,
       shift,
       status
     FROM staff_assignments
     WHERE id = ?`,
    [id]
  );

  const assignment = rows[0];

  if (!assignment || !canAccess(req, assignment.branchId)) {
    return null;
  }

  return assignment;
}

async function validateReferences(staffId, bookingId, branchId) {
  const [[member]] = await pool.query(
    'SELECT id FROM staff WHERE id = ? AND branch_id = ?',
    [staffId, branchId]
  );

  if (!member) {
    return 'Selected staff member was not found in this branch.';
  }

  const [[booking]] = await pool.query(
    'SELECT id FROM bookings WHERE id = ? AND branch_id = ?',
    [bookingId, branchId]
  );

  if (!booking) {
    return 'Selected booking was not found in this branch.';
  }

  return null;
}

// GET /api/staff-assignments
exports.getStaffAssignments = async (req, res) => {
  const where = [];
  const params = [];

  const branch = branchFilter(req);

  if (branch) {
    where.push('sa.branch_id = ?');
    params.push(branch);
  }

  if (req.query.staffId) {
    where.push('sa.staff_id = ?');
    params.push(req.query.staffId);
  }

  if (req.query.bookingId) {
    where.push('sa.booking_id = ?');
    params.push(req.query.bookingId);
  }

  if (req.query.status) {
    where.push('sa.status = ?');
    params.push(req.query.status);
  }

  const [rows] = await pool.query(
    `SELECT
       sa.id,
       sa.branch_id AS branchId,
       sa.staff_id AS staffId,
       sa.booking_id AS bookingId,
       sa.role,
       sa.assignment_date AS date,
       sa.shift,
       sa.status,
       s.name AS staffName,
       b.event_date AS eventDate
     FROM staff_assignments sa
     JOIN staff s ON s.id = sa.staff_id
     JOIN bookings b ON b.id = sa.booking_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY sa.assignment_date DESC`,
    params
  );

  res.json(rows);
};

// GET /api/staff-assignments/:id
exports.getStaffAssignmentById = async (req, res) => {
  const assignment = await findAssignment(req, req.params.id);

  if (!assignment) {
    return res.status(404).json({
      message: 'Staff assignment not found.'
    });
  }

  res.json(assignment);
};

// POST /api/staff-assignments
exports.createStaffAssignment = async (req, res) => {
  const branchId = targetBranch(req);

  if (!branchId) {
    return res.status(400).json({
      message: 'Select a branch for this assignment.'
    });
  }

  const {
    staffId,
    bookingId,
    role,
    date,
    shift = 'full_day',
    status = 'pending'
  } = req.body;

  const referenceError = await validateReferences(
    staffId,
    bookingId,
    branchId
  );

  if (referenceError) {
    return res.status(400).json({ message: referenceError });
  }

  const [result] = await pool.query(
    `INSERT INTO staff_assignments
     (branch_id, staff_id, booking_id, role, assignment_date, shift, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [branchId, staffId, bookingId, role, date, shift, status]
  );

  await logActivity(
    req,
    'CREATE_STAFF_ASSIGNMENT',
    `Created staff assignment (ID ${result.insertId})`
  );

  res.status(201).json(
    await findAssignment(req, result.insertId)
  );
};

// PUT /api/staff-assignments/:id
exports.updateStaffAssignment = async (req, res) => {
  const existing = await findAssignment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Staff assignment not found.'
    });
  }

  const {
    staffId,
    bookingId,
    role,
    date,
    shift,
    status
  } = req.body;

  const referenceError = await validateReferences(
    staffId,
    bookingId,
    existing.branchId
  );

  if (referenceError) {
    return res.status(400).json({ message: referenceError });
  }

  await pool.query(
    `UPDATE staff_assignments
     SET staff_id = ?,
         booking_id = ?,
         role = ?,
         assignment_date = ?,
         shift = ?,
         status = ?
     WHERE id = ?`,
    [staffId, bookingId, role, date, shift, status, existing.id]
  );

  await logActivity(
    req,
    'UPDATE_STAFF_ASSIGNMENT',
    `Updated staff assignment (ID ${existing.id})`
  );

  res.json(await findAssignment(req, existing.id));
};

// DELETE /api/staff-assignments/:id
exports.deleteStaffAssignment = async (req, res) => {
  const existing = await findAssignment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Staff assignment not found.'
    });
  }

  await pool.query(
    'DELETE FROM staff_assignments WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_STAFF_ASSIGNMENT',
    `Deleted staff assignment (ID ${existing.id})`
  );

  res.json({ message: 'Staff assignment deleted.' });
};
