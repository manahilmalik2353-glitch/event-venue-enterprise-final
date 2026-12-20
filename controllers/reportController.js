
const pool = require('../config/db');
const { branchFilter } = require('../utils/scope');

exports.getCompanyReport = async (req, res) => {
  const branchId = branchFilter(req);

  const bookingFilter = [];
  const paymentFilter = [
    "type = 'customer'",
    "status IN ('paid', 'partial')",
  ];
  const expenseFilter = [];

  const bookingValues = [];
  const paymentValues = [];
  const expenseValues = [];

  if (branchId !== null && branchId !== undefined) {
    bookingFilter.push('branch_id = ?');
    paymentFilter.push('branch_id = ?');
    expenseFilter.push('branch_id = ?');

    bookingValues.push(branchId);
    paymentValues.push(branchId);
    expenseValues.push(branchId);
  }

  const bookingWhere = bookingFilter.length
    ? `WHERE ${bookingFilter.join(' AND ')}`
    : '';

  const paymentWhere = `WHERE ${paymentFilter.join(' AND ')}`;

  const expenseWhere = expenseFilter.length
    ? `WHERE ${expenseFilter.join(' AND ')}`
    : '';

  // Booking summary
  const [bookingSummary] = await pool.query(
    `
      SELECT
        COUNT(*) AS totalBookings,
        SUM(status = 'confirmed') AS confirmedBookings,
        SUM(status = 'pending') AS pendingBookings,
        SUM(status = 'cancelled') AS cancelledBookings
      FROM bookings
      ${bookingWhere}
    `,
    bookingValues
  );

  // Customer revenue collected
  const [revenueSummary] = await pool.query(
    `
      SELECT COALESCE(SUM(amount), 0) AS totalRevenue
      FROM payments
      ${paymentWhere}
    `,
    paymentValues
  );

  // Expenses
  const [expenseSummary] = await pool.query(
    `
      SELECT COALESCE(SUM(amount), 0) AS totalExpenses
      FROM expenses
      ${expenseWhere}
    `,
    expenseValues
  );

  // Monthly customer revenue for the last six months
  const [monthlyRevenue] = await pool.query(
    `
      SELECT
        DATE_FORMAT(payment_date, '%Y-%m') AS month,
        SUM(amount) AS total
      FROM payments
      ${paymentWhere}
        AND payment_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
      GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
      ORDER BY month
    `,
    paymentValues
  );

  // Monthly expenses for the last six months
  const [monthlyExpenses] = await pool.query(
    `
      SELECT
        DATE_FORMAT(expense_date, '%Y-%m') AS month,
        SUM(amount) AS total
      FROM expenses
      ${expenseWhere ? expenseWhere + ' AND' : 'WHERE'}
        expense_date >= DATE_SUB(CURDATE(), INTERVAL 5 MONTH)
      GROUP BY DATE_FORMAT(expense_date, '%Y-%m')
      ORDER BY month
    `,
    expenseValues
  );

  const revenueMap = new Map(
    monthlyRevenue.map((row) => [
      row.month,
      Number(row.total),
    ])
  );

  const expenseMap = new Map(
    monthlyExpenses.map((row) => [
      row.month,
      Number(row.total),
    ])
  );

  const monthlyReport = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - i);

    const month = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
    ].join('-');

    monthlyReport.push({
      month,
      revenue: revenueMap.get(month) || 0,
      expenses: expenseMap.get(month) || 0,
    });
  }

  const totalBookings = Number(
    bookingSummary[0].totalBookings || 0
  );

  const totalRevenue = Number(
    revenueSummary[0].totalRevenue || 0
  );

  const totalExpenses = Number(
    expenseSummary[0].totalExpenses || 0
  );

  res.json({
    summary: {
      totalBookings,
      confirmedBookings: Number(
        bookingSummary[0].confirmedBookings || 0
      ),
      pendingBookings: Number(
        bookingSummary[0].pendingBookings || 0
      ),
      cancelledBookings: Number(
        bookingSummary[0].cancelledBookings || 0
      ),
      totalRevenue,
      totalExpenses,
      netProfit: totalRevenue - totalExpenses,
    },
    monthlyReport,
  });
};


// Get branches available for the Branch Reports page
exports.getReportBranches = async (req, res) => {
  try {
    const branchId = branchFilter(req);

    let sql = `
      SELECT id, name
      FROM branches
      WHERE status = 'active'
    `;

    const values = [];

    // Branch Admins can only see their own branch.
    if (branchId !== null && branchId !== undefined) {
      sql += ' AND id = ?';
      values.push(branchId);
    }

    sql += ' ORDER BY name';

    const [branches] = await pool.query(sql, values);

    res.json(branches);
  } catch (error) {
    console.error('Get report branches error:', error);
    res.status(500).json({ message: 'Failed to load report branches.' });
  }
};


// Get report for one branch
exports.getBranchReport = async (req, res) => {
  try {
    const requestedBranchId = Number(req.params.id);

    if (!Number.isInteger(requestedBranchId) || requestedBranchId <= 0) {
      return res.status(400).json({ message: 'Invalid branch ID.' });
    }

    const userBranchId = branchFilter(req);

    // Prevent users from viewing another branch's report.
    if (
      userBranchId !== null &&
      userBranchId !== undefined &&
      Number(userBranchId) !== requestedBranchId
    ) {
      return res.status(403).json({
        message: 'You are not allowed to view this branch report.',
      });
    }

    // Get branch information
    const [branchRows] = await pool.query(
      `SELECT id, name FROM branches WHERE id = ? AND status = 'active'`,
      [requestedBranchId]
    );

    if (branchRows.length === 0) {
      return res.status(404).json({ message: 'Branch not found.' });
    }

    // Count events already held (confirmed bookings in the past).
    const [eventRows] = await pool.query(
      `
        SELECT COUNT(*) AS total
        FROM bookings
        WHERE branch_id = ?
          AND status = 'confirmed'
          AND event_date <= CURDATE()
      `,
      [requestedBranchId]
    );

    // Total customer revenue collected
    const [revenueRows] = await pool.query(
      `
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM payments
        WHERE branch_id = ?
          AND type = 'customer'
          AND status IN ('paid', 'partial')
      `,
      [requestedBranchId]
    );

    // Total expenses
    const [expenseRows] = await pool.query(
      `
        SELECT COALESCE(SUM(amount), 0) AS total
        FROM expenses
        WHERE branch_id = ?
      `,
      [requestedBranchId]
    );

    // Monthly customer revenue for the last six months
    const [monthlyRows] = await pool.query(
      `
        SELECT
          DATE_FORMAT(payment_date, '%Y-%m') AS month,
          COALESCE(SUM(amount), 0) AS total
        FROM payments
        WHERE branch_id = ?
          AND type = 'customer'
          AND status IN ('paid', 'partial')
          AND payment_date >= DATE_SUB(
            DATE_FORMAT(CURDATE(), '%Y-%m-01'),
            INTERVAL 5 MONTH
          )
        GROUP BY DATE_FORMAT(payment_date, '%Y-%m')
        ORDER BY month
      `,
      [requestedBranchId]
    );

    const revenue = Number(revenueRows[0].total || 0);
    const expenses = Number(expenseRows[0].total || 0);

    const revenueMap = new Map(
      monthlyRows.map((row) => [
        row.month,
        Number(row.total),
      ])
    );

    const monthly = [];

    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setDate(1);
      date.setMonth(date.getMonth() - i);

      const month = [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
      ].join('-');

      monthly.push({
        label: month,
        value: revenueMap.get(month) || 0,
      });
    }

    res.json({
      branch: branchRows[0],
      events: Number(eventRows[0].total || 0),
      revenue,
      expenses,
      profit: revenue - expenses,
      monthly,
    });
  } catch (error) {
    console.error('Get branch report error:', error);
    res.status(500).json({ message: 'Failed to load branch report.' });
  }
};
