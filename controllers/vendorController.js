
const pool = require('../config/db');
const { branchFilter, targetBranch, canAccess } = require('../utils/scope');
const { logActivity } = require('../utils/logActivity');

/* =========================================
   VENDOR MANAGEMENT
========================================= */

const VENDOR_COLUMNS = `
  id,
  branch_id AS branchId,
  name,
  category,
  contact_person AS contact,
  phone,
  email,
  address,
  status
`;

async function findVendor(req, id) {
  const [rows] = await pool.query(
    `SELECT ${VENDOR_COLUMNS} FROM vendors WHERE id = ?`,
    [id]
  );

  const vendor = rows[0];

  if (!vendor || !canAccess(req, vendor.branchId)) {
    return null;
  }

  return vendor;
}

// GET /api/vendors
exports.getVendors = async (req, res) => {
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

  if (req.query.category) {
    where.push('category = ?');
    params.push(req.query.category);
  }

  if (req.query.search) {
    const search = `%${req.query.search}%`;
    where.push('(name LIKE ? OR contact_person LIKE ? OR category LIKE ?)');
    params.push(search, search, search);
  }

  const [rows] = await pool.query(
    `SELECT ${VENDOR_COLUMNS}
     FROM vendors
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY name`,
    params
  );

  res.json(rows);
};

// GET /api/vendors/:id
exports.getVendorById = async (req, res) => {
  const vendor = await findVendor(req, req.params.id);

  if (!vendor) {
    return res.status(404).json({ message: 'Vendor not found.' });
  }

  const [assignments] = await pool.query(
    `SELECT
       va.id,
       va.booking_id AS bookingId,
       va.service,
       va.agreed_amount AS amount,
       va.status,
       b.event_date AS eventDate,
       bd.event_type AS eventType,
       c.name AS customer
     FROM vendor_assignments va
     JOIN bookings b ON b.id = va.booking_id
     JOIN customers c ON c.id = b.customer_id
     LEFT JOIN booking_details bd ON bd.booking_id = b.id
     WHERE va.vendor_id = ?
     ORDER BY b.event_date DESC`,
    [vendor.id]
  );

  const [[paid]] = await pool.query(
    `SELECT COALESCE(SUM(amount), 0) AS totalPaid
     FROM payments
     WHERE vendor_id = ?
       AND type = 'vendor'
       AND status IN ('paid', 'partial')`,
    [vendor.id]
  );

  res.json({
    ...vendor,
    totalPaid: Number(paid.totalPaid),
    assignments: assignments.map((assignment) => ({
      ...assignment,
      amount: Number(assignment.amount)
    }))
  });
};

// POST /api/vendors
exports.createVendor = async (req, res) => {
  const branchId = targetBranch(req);

  if (!branchId) {
    return res.status(400).json({
      message: 'Select a branch for this vendor.'
    });
  }

  const {
    name,
    category,
    contact,
    phone,
    email,
    address,
    status = 'active'
  } = req.body;

  const [result] = await pool.query(
    `INSERT INTO vendors
     (branch_id, name, category, contact_person, phone, email, address, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      branchId,
      name,
      category,
      contact,
      phone,
      email || null,
      address || null,
      status
    ]
  );

  await logActivity(
    req,
    'CREATE_VENDOR',
    `Added vendor "${name}" (ID ${result.insertId})`
  );

  res.status(201).json(await findVendor(req, result.insertId));
};

// PUT /api/vendors/:id
exports.updateVendor = async (req, res) => {
  const existing = await findVendor(req, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: 'Vendor not found.' });
  }

  const {
    name,
    category,
    contact,
    phone,
    email,
    address,
    status = existing.status
  } = req.body;

  await pool.query(
    `UPDATE vendors
     SET name = ?,
         category = ?,
         contact_person = ?,
         phone = ?,
         email = ?,
         address = ?,
         status = ?
     WHERE id = ?`,
    [
      name,
      category,
      contact,
      phone,
      email || null,
      address || null,
      status,
      existing.id
    ]
  );

  await logActivity(
    req,
    'UPDATE_VENDOR',
    `Updated vendor "${name}" (ID ${existing.id})`
  );

  res.json(await findVendor(req, existing.id));
};

// DELETE /api/vendors/:id
exports.deleteVendor = async (req, res) => {
  const existing = await findVendor(req, req.params.id);

  if (!existing) {
    return res.status(404).json({ message: 'Vendor not found.' });
  }

  const [[used]] = await pool.query(
    'SELECT COUNT(*) AS n FROM vendor_assignments WHERE vendor_id = ?',
    [existing.id]
  );

  if (used.n > 0) {
    return res.status(409).json({
      message: 'This vendor has event assignments. Set the vendor to inactive instead of deleting.'
    });
  }

  await pool.query(
    'DELETE FROM vendors WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_VENDOR',
    `Deleted vendor "${existing.name}" (ID ${existing.id})`
  );

  res.json({ message: 'Vendor deleted.' });
}


/* =========================================
   VENDOR ASSIGNMENTS
========================================= */

async function findAssignment(req, id) {
  const [rows] = await pool.query(
    `SELECT
       id,
       branch_id AS branchId,
       vendor_id AS vendorId,
       booking_id AS bookingId,
       service,
       agreed_amount AS amount,
       status
     FROM vendor_assignments
     WHERE id = ?`,
    [id]
  );

  const assignment = rows[0];

  if (!assignment || !canAccess(req, assignment.branchId)) {
    return null;
  }

  return assignment;
}

async function validateReferences(vendorId, bookingId, branchId) {
  const [[vendor]] = await pool.query(
    'SELECT id FROM vendors WHERE id = ? AND branch_id = ?',
    [vendorId, branchId]
  );

  if (!vendor) {
    return 'Selected vendor was not found in this branch.';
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

// GET /api/vendor-assignments
exports.getVendorAssignments = async (req, res) => {
  const where = [];
  const params = [];

  const branch = branchFilter(req);

  if (branch) {
    where.push('va.branch_id = ?');
    params.push(branch);
  }

  if (req.query.vendorId) {
    where.push('va.vendor_id = ?');
    params.push(req.query.vendorId);
  }

  if (req.query.bookingId) {
    where.push('va.booking_id = ?');
    params.push(req.query.bookingId);
  }

  if (req.query.status) {
    where.push('va.status = ?');
    params.push(req.query.status);
  }

  const [rows] = await pool.query(
    `SELECT
       va.id,
       va.branch_id AS branchId,
       va.vendor_id AS vendorId,
       va.booking_id AS bookingId,
       va.service,
       va.agreed_amount AS amount,
       va.status,
       v.name AS vendorName,
       b.event_date AS eventDate
     FROM vendor_assignments va
     JOIN vendors v ON v.id = va.vendor_id
     JOIN bookings b ON b.id = va.booking_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY va.created_at DESC`,
    params
  );

  res.json(
    rows.map((row) => ({
      ...row,
      amount: Number(row.amount)
    }))
  );
};

// GET /api/vendor-assignments/:id
exports.getVendorAssignmentById = async (req, res) => {
  const assignment = await findAssignment(req, req.params.id);

  if (!assignment) {
    return res.status(404).json({
      message: 'Vendor assignment not found.'
    });
  }

  res.json(assignment);
};

// POST /api/vendor-assignments
exports.createVendorAssignment = async (req, res) => {
  const branchId = targetBranch(req);

  if (!branchId) {
    return res.status(400).json({
      message: 'Select a branch for this assignment.'
    });
  }

  const {
    vendorId,
    bookingId,
    service,
    amount,
    status = 'pending'
  } = req.body;

  const referenceError = await validateReferences(
    vendorId,
    bookingId,
    branchId
  );

  if (referenceError) {
    return res.status(400).json({ message: referenceError });
  }

  const [result] = await pool.query(
    `INSERT INTO vendor_assignments
     (branch_id, vendor_id, booking_id, service, agreed_amount, status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [branchId, vendorId, bookingId, service, amount, status]
  );

  await logActivity(
    req,
    'CREATE_VENDOR_ASSIGNMENT',
    `Created vendor assignment (ID ${result.insertId})`
  );

  res.status(201).json(
    await findAssignment(req, result.insertId)
  );
};

// PUT /api/vendor-assignments/:id
exports.updateVendorAssignment = async (req, res) => {
  const existing = await findAssignment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Vendor assignment not found.'
    });
  }

  const {
    vendorId,
    bookingId,
    service,
    amount,
    status
  } = req.body;

  const referenceError = await validateReferences(
    vendorId,
    bookingId,
    existing.branchId
  );

  if (referenceError) {
    return res.status(400).json({ message: referenceError });
  }

  await pool.query(
    `UPDATE vendor_assignments
     SET vendor_id = ?,
         booking_id = ?,
         service = ?,
         agreed_amount = ?,
         status = ?
     WHERE id = ?`,
    [
      vendorId,
      bookingId,
      service,
      amount,
      status,
      existing.id
    ]
  );

  await logActivity(
    req,
    'UPDATE_VENDOR_ASSIGNMENT',
    `Updated vendor assignment (ID ${existing.id})`
  );

  res.json(await findAssignment(req, existing.id));
};

// DELETE /api/vendor-assignments/:id
exports.deleteVendorAssignment = async (req, res) => {
  const existing = await findAssignment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Vendor assignment not found.'
    });
  }

  await pool.query(
    'DELETE FROM vendor_assignments WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_VENDOR_ASSIGNMENT',
    `Deleted vendor assignment (ID ${existing.id})`
  );

  res.json({ message: 'Vendor assignment deleted.' });
};
