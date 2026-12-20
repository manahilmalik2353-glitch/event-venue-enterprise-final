// Super admin can see any branch. Everyone else is locked to their own branch.
exports.branchFilter = (req) =>
  req.user.role === 'super_admin'
    ? (req.query.branch_id ? Number(req.query.branch_id) : null)
    : req.user.branchId;

exports.canAccess = (req, branchId) =>
  req.user.role === 'super_admin' || req.user.branchId === branchId;

// Which branch a new record belongs to
exports.targetBranch = (req) =>
  req.user.role === 'super_admin' ? Number(req.body.branch_id) : req.user.branchId;