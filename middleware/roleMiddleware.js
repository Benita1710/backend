// middleware/roleMiddleware.js
// allows route only for admin role
const roleMiddleware = (roles = []) => {
  // roles can be a single role string or array
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ status: 'error', message: 'Not authenticated' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ status: 'error', message: 'Forbidden: you do not have access to this resource' });
    }
    next();
  };
};

module.exports = roleMiddleware;
