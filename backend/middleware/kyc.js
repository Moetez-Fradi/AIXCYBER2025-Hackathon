// Simple KYC & role middleware (mock). Expects header 'x-user-id' and 'x-user-role'.

module.exports = function(requiredRoles = []) {
  return (req, res, next) => {
    const userId = req.header('x-user-id');
    const role = req.header('x-user-role');
    if (!userId || !role) return res.status(401).json({ error: 'Missing user headers for KYC' });
    req.user = { id: userId, role };
    if (requiredRoles.length && !requiredRoles.includes(role)) {
      return res.status(403).json({ error: 'Forbidden - role required: ' + requiredRoles.join(',') });
    }
    next();
  };
};
