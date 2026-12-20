// Catches errors from async functions so the server never crashes
module.exports = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);