
const pool = require('../config/db');
const { branchFilter, canAccess } = require('../utils/scope');
const { logActivity } = require('../utils/logActivity');

// --------------------------------------------------
// BUDGET MANAGEMENT
// --------------------------------------------------

exports.listBudgets = async (req, res) => {
  const branchId = branchFilter(req);

  let sql = `
    SELECT
      b.id,
      b.branch_id AS branchId,
      b.booking_id AS bookingId,
      b.category,
      b.estimated_amount AS amount,
      b.notes,
      bk.event_date AS eventDate
    FROM budgets b
    LEFT JOIN bookings bk ON b.booking_id = bk.id
  `;

  const values = [];

  if (branchId !== null && branchId !== undefined) {
    sql += ' WHERE b.branch_id = ?';
    values.push(branchId);
  }

  sql += ' ORDER BY b.id DESC';

  const [rows] = await pool.query(sql, values);
  res.json(rows);
};

exports.createBudget = async (req, res) => {
  const { bookingId, category, amount, notes } = req.body;

  if (
    !bookingId ||
    !category ||
    amount === undefined ||
    amount === '' ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) < 0
  ) {
    return res.status(400).json({
      message: 'Booking, category and a valid amount are required.',
    });
  }

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }

  if (!canAccess(req, booking.branch_id)) {
    return res.status(403).json({
      message: 'You cannot access this booking.',
    });
  }

  const [result] = await pool.query(
    `INSERT INTO budgets
     (branch_id, booking_id, category, estimated_amount, notes, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      booking.branch_id,
      bookingId,
      category,
      Number(amount),
      notes || null,
      req.user.id,
    ]
  );

  res.status(201).json({
    message: 'Budget item created successfully.',
    id: result.insertId,
  });
};

exports.updateBudget = async (req, res) => {
  const { id } = req.params;
  const { bookingId, category, amount, notes } = req.body;

  const [[budget]] = await pool.query(
    'SELECT * FROM budgets WHERE id = ?',
    [id]
  );

  if (!budget) {
    return res.status(404).json({
      message: 'Budget item not found.',
    });
  }

  if (!canAccess(req, budget.branch_id)) {
    return res.status(403).json({
      message: 'You cannot update this budget item.',
    });
  }

  if (
    !bookingId ||
    !category ||
    amount === undefined ||
    amount === '' ||
    !Number.isFinite(Number(amount)) ||
    Number(amount) < 0
  ) {
    return res.status(400).json({
      message: 'Booking, category and a valid amount are required.',
    });
  }

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (!booking) {
    return res.status(404).json({ message: 'Booking not found.' });
  }

  if (
    Number(booking.branch_id) !== Number(budget.branch_id) ||
    !canAccess(req, booking.branch_id)
  ) {
    return res.status(403).json({
      message: 'You cannot access this booking.',
    });
  }

  await pool.query(
    `UPDATE budgets
     SET booking_id = ?, category = ?, estimated_amount = ?, notes = ?
     WHERE id = ?`,
    [bookingId, category, Number(amount), notes || null, id]
  );

  res.json({ message: 'Budget item updated successfully.' });
};

exports.deleteBudget = async (req, res) => {
  const { id } = req.params;

  const [[budget]] = await pool.query(
    'SELECT * FROM budgets WHERE id = ?',
    [id]
  );

  if (!budget) {
    return res.status(404).json({
      message: 'Budget item not found.',
    });
  }

  if (!canAccess(req, budget.branch_id)) {
    return res.status(403).json({
      message: 'You cannot delete this budget item.',
    });
  }

  await pool.query('DELETE FROM budgets WHERE id = ?', [id]);

  res.json({ message: 'Budget item deleted successfully.' });
};

// --------------------------------------------------
// EXPENSE MANAGEMENT
// --------------------------------------------------

async function findExpense(req, id) {
  const [rows] = await pool.query(
    `SELECT
       e.id,
       e.branch_id AS branchId,
       e.booking_id AS bookingId,
       e.category,
       e.description,
       e.amount,
       e.expense_date AS date
     FROM expenses e
     WHERE e.id = ?`,
    [id]
  );

  const expense = rows[0];

  if (!expense || !canAccess(req, expense.branchId)) {
    return null;
  }

  return expense;
}

exports.listExpenses = async (req, res) => {
  const where = [];
  const params = [];

  const branchId = branchFilter(req);

  if (branchId !== null && branchId !== undefined) {
    where.push('e.branch_id = ?');
    params.push(branchId);
  }

  if (req.query.category) {
    where.push('e.category = ?');
    params.push(req.query.category);
  }

  const [rows] = await pool.query(
    `SELECT
       e.id,
       e.branch_id AS branchId,
       e.booking_id AS bookingId,
       e.category,
       e.description,
       e.amount,
       e.expense_date AS date
     FROM expenses e
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY e.expense_date DESC, e.id DESC`,
    params
  );

  res.json(rows);
};

exports.getExpense = async (req, res) => {
  const expense = await findExpense(req, req.params.id);

  if (!expense) {
    return res.status(404).json({
      message: 'Expense not found.',
    });
  }

  res.json(expense);
};

exports.createExpense = async (req, res) => {
  const {
    bookingId,
    category,
    description,
    amount,
    date,
  } = req.body;

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (!booking || !canAccess(req, booking.branch_id)) {
    return res.status(400).json({
      message: 'Selected booking was not found in this branch.',
    });
  }

  const [result] = await pool.query(
    `INSERT INTO expenses
     (branch_id, booking_id, category, description, amount, expense_date, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      booking.branch_id,
      bookingId,
      category,
      description,
      amount,
      date,
      req.user.id,
    ]
  );

  await logActivity(
    req,
    'CREATE_EXPENSE',
    `Created expense "${description}" (ID ${result.insertId})`
  );

  res.status(201).json(
    await findExpense(req, result.insertId)
  );
};

exports.updateExpense = async (req, res) => {
  const existing = await findExpense(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Expense not found.',
    });
  }

  const {
    bookingId,
    category,
    description,
    amount,
    date,
  } = req.body;

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (
    !booking ||
    Number(booking.branch_id) !== Number(existing.branchId)
  ) {
    return res.status(400).json({
      message: 'Selected booking was not found in this branch.',
    });
  }

  await pool.query(
    `UPDATE expenses
     SET booking_id = ?,
         category = ?,
         description = ?,
         amount = ?,
         expense_date = ?
     WHERE id = ?`,
    [
      bookingId,
      category,
      description,
      amount,
      date,
      existing.id,
    ]
  );

  await logActivity(
    req,
    'UPDATE_EXPENSE',
    `Updated expense "${description}" (ID ${existing.id})`
  );

  res.json(await findExpense(req, existing.id));
};

exports.deleteExpense = async (req, res) => {
  const existing = await findExpense(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Expense not found.',
    });
  }

  await pool.query(
    'DELETE FROM expenses WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_EXPENSE',
    `Deleted expense "${existing.description}" (ID ${existing.id})`
  );

  res.json({ message: 'Expense deleted.' });
};

// --------------------------------------------------
// PAYMENT MANAGEMENT
// --------------------------------------------------

async function findPayment(req, id) {
  const [rows] = await pool.query(
    `SELECT
       p.id,
       p.branch_id AS branchId,
       p.booking_id AS bookingId,
       p.type,
       p.vendor_id AS vendorId,
       p.amount,
       p.method,
       p.payment_date AS date,
       p.status,
       p.reference,
       c.name AS customer
     FROM payments p
     JOIN bookings b ON b.id = p.booking_id
     JOIN customers c ON c.id = b.customer_id
     WHERE p.id = ? AND p.type = 'customer'`,
    [id]
  );

  const payment = rows[0];

  if (!payment || !canAccess(req, payment.branchId)) {
    return null;
  }

  return payment;
}

exports.listPayments = async (req, res) => {
  const where = ["p.type = 'customer'"];
  const params = [];

  const branchId = branchFilter(req);

  if (branchId !== null && branchId !== undefined) {
    where.push('p.branch_id = ?');
    params.push(branchId);
  }

  if (req.query.status) {
    where.push('p.status = ?');
    params.push(req.query.status);
  }

  const [rows] = await pool.query(
    `SELECT
       p.id,
       p.branch_id AS branchId,
       p.booking_id AS bookingId,
       p.amount,
       p.method,
       p.payment_date AS date,
       p.status,
       p.reference,
       c.name AS customer
     FROM payments p
     JOIN bookings b ON b.id = p.booking_id
     JOIN customers c ON c.id = b.customer_id
     WHERE ${where.join(' AND ')}
     ORDER BY p.payment_date DESC, p.id DESC`,
    params
  );

  res.json(rows);
};

exports.getPayment = async (req, res) => {
  const payment = await findPayment(req, req.params.id);

  if (!payment) {
    return res.status(404).json({
      message: 'Payment not found.',
    });
  }

  res.json(payment);
};

exports.createPayment = async (req, res) => {
  const {
    bookingId,
    amount,
    method,
    date,
    status = 'paid',
    reference = null,
  } = req.body;

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (!booking || !canAccess(req, booking.branch_id)) {
    return res.status(400).json({
      message: 'Selected booking was not found in this branch.',
    });
  }

  const [result] = await pool.query(
    `INSERT INTO payments
     (branch_id, booking_id, type, vendor_id, amount, method,
      payment_date, status, reference, created_by)
     VALUES (?, ?, 'customer', NULL, ?, ?, ?, ?, ?, ?)`,
    [
      booking.branch_id,
      bookingId,
      amount,
      method,
      date,
      status,
      reference,
      req.user.id,
    ]
  );

  await logActivity(
    req,
    'CREATE_PAYMENT',
    `Recorded customer payment (ID ${result.insertId})`
  );

  res.status(201).json(
    await findPayment(req, result.insertId)
  );
};

exports.updatePayment = async (req, res) => {
  const existing = await findPayment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Payment not found.',
    });
  }

  const {
    bookingId,
    amount,
    method,
    date,
    status,
    reference = null,
  } = req.body;

  const [[booking]] = await pool.query(
    'SELECT id, branch_id FROM bookings WHERE id = ?',
    [bookingId]
  );

  if (
    !booking ||
    Number(booking.branch_id) !== Number(existing.branchId)
  ) {
    return res.status(400).json({
      message: 'Selected booking was not found in this branch.',
    });
  }

  await pool.query(
    `UPDATE payments
     SET booking_id = ?,
         amount = ?,
         method = ?,
         payment_date = ?,
         status = ?,
         reference = ?
     WHERE id = ? AND type = 'customer'`,
    [
      bookingId,
      amount,
      method,
      date,
      status,
      reference,
      existing.id,
    ]
  );

  await logActivity(
    req,
    'UPDATE_PAYMENT',
    `Updated customer payment (ID ${existing.id})`
  );

  res.json(await findPayment(req, existing.id));
};

exports.paymentHistory = async (req, res) => {
  const where = [];
  const params = [];

  const branchId = branchFilter(req);

  if (branchId !== null && branchId !== undefined) {
    where.push('p.branch_id = ?');
    params.push(branchId);
  }

  if (req.query.status) {
    where.push('p.status = ?');
    params.push(req.query.status);
  }

  if (req.query.bookingId) {
    where.push('p.booking_id = ?');
    params.push(req.query.bookingId);
  }

  const [rows] = await pool.query(
    `SELECT
       p.id,
       p.booking_id AS bookingId,
       p.type,
       p.amount,
       p.method,
       p.payment_date AS paymentDate,
       p.status,
       p.reference,
       c.name AS customer,
       v.name AS vendor
     FROM payments p
     LEFT JOIN bookings b ON b.id = p.booking_id
     LEFT JOIN customers c ON c.id = b.customer_id
     LEFT JOIN vendors v ON v.id = p.vendor_id
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY p.payment_date DESC, p.id DESC`,
    params
  );

  res.json(rows);
};

exports.deletePayment = async (req, res) => {
  const existing = await findPayment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Payment not found.',
    });
  }

  await pool.query(
    "DELETE FROM payments WHERE id = ? AND type = 'customer'",
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_PAYMENT',
    `Deleted customer payment (ID ${existing.id})`
  );

  res.json({ message: 'Payment deleted.' });
};
