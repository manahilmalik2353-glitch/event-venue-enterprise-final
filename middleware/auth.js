const jwt = require('jsonwebtoken');

// Is the user logged in? (checks the token on EVERY request)
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Please login first' });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: 'Session expired. Please login again' });
  }
}

// Is this role allowed? e.g. authorize('super_admin')
function authorize(...roles) {
  return (req, res, next) =>
    roles.includes(req.user.role)
      ? next()
      : res.status(403).json({ message: 'You are not allowed to do this' });
}

module.exports = { authenticate, authorize };