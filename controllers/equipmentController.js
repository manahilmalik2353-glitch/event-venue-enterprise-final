
const pool = require('../config/db');
const { branchFilter, targetBranch, canAccess } = require('../utils/scope');
const { logActivity } = require('../utils/logActivity');

/* =========================================
   EQUIPMENT MANAGEMENT
========================================= */

const EQUIPMENT_COLUMNS = `
  id,
  branch_id AS branchId,
  name,
  category,
  total_quantity AS total,
  condition_status AS \`condition\`
`;

async function findEquipment(req, id) {
  const [rows] = await pool.query(
    `SELECT ${EQUIPMENT_COLUMNS} FROM equipment WHERE id = ?`,
    [id]
  );

  const equipment = rows[0];

  if (!equipment || !canAccess(req, equipment.branchId)) {
    return null;
  }

  return equipment;
}

// GET /api/equipment
exports.getEquipment = async (req, res) => {
  const where = [];
  const params = [];

  const branch = branchFilter(req);

  if (branch) {
    where.push('branch_id = ?');
    params.push(branch);
  }

  if (req.query.category) {
    where.push('category = ?');
    params.push(req.query.category);
  }

  if (req.query.condition) {
    where.push('condition_status = ?');
    params.push(req.query.condition);
  }

  if (req.query.search) {
    where.push('name LIKE ?');
    params.push(`%${req.query.search}%`);
  }

  const [rows] = await pool.query(
    `SELECT ${EQUIPMENT_COLUMNS}
     FROM equipment
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY name`,
    params
  );

  res.json(rows);
};

// POST /api/equipment
exports.createEquipment = async (req, res) => {
  const branchId = targetBranch(req);

  if (!branchId) {
    return res.status(400).json({
      message: 'Select a branch for this equipment.'
    });
  }

  const {
    name,
    category,
    total,
    condition = 'good'
  } = req.body;

  const [result] = await pool.query(
    `INSERT INTO equipment
     (branch_id, name, category, total_quantity, condition_status)
     VALUES (?, ?, ?, ?, ?)`,
    [branchId, name, category, total, condition]
  );

  await logActivity(
    req,
    'CREATE_EQUIPMENT',
    `Added equipment "${name}" (ID ${result.insertId})`
  );

  res.status(201).json(
    await findEquipment(req, result.insertId)
  );
};

// PUT /api/equipment/:id
exports.updateEquipment = async (req, res) => {
  const existing = await findEquipment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Equipment not found.'
    });
  }

  const {
    name,
    category,
    total,
    condition = existing.condition
  } = req.body;

  const [[active]] = await pool.query(
    `SELECT COALESCE(SUM(quantity), 0) AS n
     FROM equipment_allocations
     WHERE equipment_id = ?
       AND status = 'allocated'
       AND to_date >= CURDATE()`,
    [existing.id]
  );

  if (Number(total) < Number(active.n)) {
    return res.status(409).json({
      message: `${active.n} units are still allocated. Return or reduce allocations before lowering the total.`
    });
  }

  await pool.query(
    `UPDATE equipment
     SET name = ?,
         category = ?,
         total_quantity = ?,
         condition_status = ?
     WHERE id = ?`,
    [name, category, total, condition, existing.id]
  );

  await logActivity(
    req,
    'UPDATE_EQUIPMENT',
    `Updated equipment "${name}" (ID ${existing.id})`
  );

  res.json(await findEquipment(req, existing.id));
};

// DELETE /api/equipment/:id
exports.deleteEquipment = async (req, res) => {
  const existing = await findEquipment(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Equipment not found.'
    });
  }

  const [[used]] = await pool.query(
    'SELECT COUNT(*) AS n FROM equipment_allocations WHERE equipment_id = ?',
    [existing.id]
  );

  if (used.n > 0) {
    return res.status(409).json({
      message: 'This equipment has allocation history. Mark it "out of service" instead of deleting.'
    });
  }

  await pool.query(
    'DELETE FROM equipment WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_EQUIPMENT',
    `Deleted equipment "${existing.name}" (ID ${existing.id})`
  );

  res.json({ message: 'Equipment deleted.' });
}


/* =========================================
   EQUIPMENT AVAILABILITY
========================================= */

// GET /api/equipment/availability
exports.getAvailability = async (req, res) => {
  const params = [req.query.date, req.query.date];

  let branchWhere = '';

  const branch = branchFilter(req);

  if (branch) {
    branchWhere = 'WHERE e.branch_id = ?';
    params.push(branch);
  }

  const [rows] = await pool.query(
    `SELECT
       e.id,
       e.name,
       e.category,
       e.total_quantity AS total,
       e.condition_status AS \`condition\`,
       COALESCE(SUM(a.quantity), 0) AS inUse
     FROM equipment e
     LEFT JOIN equipment_allocations a
       ON a.equipment_id = e.id
       AND a.status = 'allocated'
       AND a.from_date <= ?
       AND a.to_date >= ?
     ${branchWhere}
     GROUP BY e.id
     ORDER BY e.name`,
    params
  );

  res.json(rows.map((item) => {
    const usable = item.condition === 'out_of_service'
      ? 0
      : Number(item.total);

    const inUse = Number(item.inUse);
    const available = Math.max(usable - inUse, 0);

    const status = available === 0
      ? 'fully_booked'
      : available <= usable * 0.2
        ? 'low_stock'
        : 'available';

    return {
      ...item,
      total: Number(item.total),
      inUse,
      available,
      status
    };
  }));
};


/* =========================================
   EQUIPMENT ALLOCATIONS
========================================= */

const ALLOCATION_SELECT = `
  SELECT
    a.id,
    a.branch_id AS branchId,
    a.equipment_id AS equipmentId,
    e.name AS equipmentName,
    a.booking_id AS bookingId,
    b.event_date AS eventDate,
    COALESCE(bd.event_type, 'Event') AS eventType,
    c.name AS customer,
    a.quantity AS qty,
    a.from_date AS fromDate,
    a.to_date AS toDate,
    a.status,
    a.returned_at AS returnedAt
  FROM equipment_allocations a
  JOIN equipment e ON e.id = a.equipment_id
  JOIN bookings b ON b.id = a.booking_id
  JOIN customers c ON c.id = b.customer_id
  LEFT JOIN booking_details bd ON bd.booking_id = b.id
`;

async function findAllocation(req, id) {
  const [rows] = await pool.query(
    `${ALLOCATION_SELECT} WHERE a.id = ?`,
    [id]
  );

  const allocation = rows[0];

  if (!allocation || !canAccess(req, allocation.branchId)) {
    return null;
  }

  return allocation;
}

async function withTransaction(fn) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const result = await fn(connection);

    await connection.commit();

    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Check equipment quantity, condition, booking and branch before allocating.
async function checkAllocation(connection, req, data, ignoreId = 0) {
  const [[equipment]] = await connection.query(
    `SELECT id, branch_id, total_quantity, condition_status
     FROM equipment
     WHERE id = ?
     FOR UPDATE`,
    [data.equipmentId]
  );

  const [[booking]] = await connection.query(
    'SELECT id, branch_id, status FROM bookings WHERE id = ?',
    [data.bookingId]
  );

  if (!equipment) {
    return {
      error: {
        status: 400,
        message: 'The selected equipment does not exist.'
      }
    };
  }

  if (!booking) {
    return {
      error: {
        status: 400,
        message: 'The selected event does not exist.'
      }
    };
  }

  if (!canAccess(req, booking.branch_id)) {
    return {
      error: {
        status: 403,
        message: 'You cannot allocate equipment to another branch\'s event.'
      }
    };
  }

  if (Number(equipment.branch_id) !== Number(booking.branch_id)) {
    return {
      error: {
        status: 400,
        message: 'The equipment and the event must belong to the same branch.'
      }
    };
  }

  if (booking.status === 'cancelled') {
    return {
      error: {
        status: 400,
        message: 'You cannot allocate equipment to a cancelled event.'
      }
    };
  }

  if (equipment.condition_status === 'out_of_service') {
    return {
      error: {
        status: 400,
        message: 'This equipment is out of service.'
      }
    };
  }

  const [[used]] = await connection.query(
    `SELECT COALESCE(SUM(quantity), 0) AS n
     FROM equipment_allocations
     WHERE equipment_id = ?
       AND status = 'allocated'
       AND from_date <= ?
       AND to_date >= ?
       AND id <> ?`,
    [
      data.equipmentId,
      data.toDate,
      data.fromDate,
      ignoreId
    ]
  );

  const free = Number(equipment.total_quantity) - Number(used.n);

  if (Number(data.quantity) > free) {
    return {
      error: {
        status: 409,
        message: `Only ${free} unit(s) are free for those dates.`
      }
    };
  }

  return {
    branchId: booking.branch_id
  };
}

// GET /api/equipment-allocations
exports.getAllocations = async (req, res) => {
  const where = [];
  const params = [];

  const branch = branchFilter(req);

  if (branch) {
    where.push('a.branch_id = ?');
    params.push(branch);
  }

  if (req.query.equipment_id) {
    where.push('a.equipment_id = ?');
    params.push(req.query.equipment_id);
  }

  if (req.query.booking_id) {
    where.push('a.booking_id = ?');
    params.push(req.query.booking_id);
  }

  if (req.query.status) {
    where.push('a.status = ?');
    params.push(req.query.status);
  }

  if (req.query.search) {
    const search = `%${req.query.search}%`;
    where.push('(e.name LIKE ? OR c.name LIKE ?)');
    params.push(search, search);
  }

  const [rows] = await pool.query(
    `${ALLOCATION_SELECT}
     ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
     ORDER BY a.from_date DESC`,
    params
  );

  res.json(rows);
};

// POST /api/equipment-allocations
exports.createAllocation = async (req, res) => {
  const {
    equipmentId,
    bookingId,
    qty,
    fromDate,
    toDate
  } = req.body;

  const data = {
    equipmentId,
    bookingId,
    quantity: qty,
    fromDate,
    toDate
  };

  const result = await withTransaction(async (connection) => {
    const check = await checkAllocation(connection, req, data);

    if (check.error) {
      return check;
    }

    const [insert] = await connection.query(
      `INSERT INTO equipment_allocations
       (branch_id, equipment_id, booking_id, quantity, from_date, to_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?, 'allocated', ?)`,
      [
        check.branchId,
        equipmentId,
        bookingId,
        qty,
        fromDate,
        toDate,
        req.user.id
      ]
    );

    return { id: insert.insertId };
  });

  if (result.error) {
    return res.status(result.error.status).json({
      message: result.error.message
    });
  }

  await logActivity(
    req,
    'ALLOCATE_EQUIPMENT',
    `Allocated ${qty} x equipment ${equipmentId} to event ${bookingId}`
  );

  res.status(201).json(
    await findAllocation(req, result.id)
  );
};

// PUT /api/equipment-allocations/:id
exports.updateAllocation = async (req, res) => {
  const existing = await findAllocation(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Allocation not found.'
    });
  }

  const {
    equipmentId,
    bookingId,
    qty,
    fromDate,
    toDate,
    status = existing.status
  } = req.body;

  const data = {
    equipmentId,
    bookingId,
    quantity: qty,
    fromDate,
    toDate
  };

  const result = await withTransaction(async (connection) => {
    let branchId = existing.branchId;

    if (status === 'allocated') {
      const check = await checkAllocation(
        connection,
        req,
        data,
        existing.id
      );

      if (check.error) {
        return check;
      }

      branchId = check.branchId;
    }

    await connection.query(
      `UPDATE equipment_allocations
       SET branch_id = ?,
           equipment_id = ?,
           booking_id = ?,
           quantity = ?,
           from_date = ?,
           to_date = ?,
           status = ?,
           returned_at = ${
             status === 'returned'
               ? 'COALESCE(returned_at, NOW())'
               : 'NULL'
           }
       WHERE id = ?`,
      [
        branchId,
        equipmentId,
        bookingId,
        qty,
        fromDate,
        toDate,
        status,
        existing.id
      ]
    );

    return { id: existing.id };
  });

  if (result.error) {
    return res.status(result.error.status).json({
      message: result.error.message
    });
  }

  await logActivity(
    req,
    'UPDATE_ALLOCATION',
    `Updated equipment allocation ID ${existing.id}`
  );

  res.json(await findAllocation(req, existing.id));
};

// POST /api/equipment-allocations/:id/return
exports.returnAllocation = async (req, res) => {
  const existing = await findAllocation(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Allocation not found.'
    });
  }

  if (existing.status === 'returned') {
    return res.status(409).json({
      message: 'This equipment was already returned.'
    });
  }

  await pool.query(
    `UPDATE equipment_allocations
     SET status = 'returned',
         returned_at = NOW()
     WHERE id = ?`,
    [existing.id]
  );

  await logActivity(
    req,
    'RETURN_EQUIPMENT',
    `Marked allocation ID ${existing.id} as returned`
  );

  res.json(await findAllocation(req, existing.id));
};

// DELETE /api/equipment-allocations/:id
exports.deleteAllocation = async (req, res) => {
  const existing = await findAllocation(req, req.params.id);

  if (!existing) {
    return res.status(404).json({
      message: 'Allocation not found.'
    });
  }

  await pool.query(
    'DELETE FROM equipment_allocations WHERE id = ?',
    [existing.id]
  );

  await logActivity(
    req,
    'DELETE_ALLOCATION',
    `Deleted equipment allocation ID ${existing.id}`
  );

  res.json({ message: 'Allocation deleted.' });
};
