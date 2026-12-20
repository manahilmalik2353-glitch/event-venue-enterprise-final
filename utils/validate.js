exports.missing = (body, fields) =>
  fields.filter((f) => body[f] === undefined || body[f] === null || String(body[f]).trim() === '');

exports.isEmail = (email) => /^\S+@\S+\.\S+$/.test(email);