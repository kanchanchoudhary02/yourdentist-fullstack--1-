const jwt = require('jsonwebtoken');

// Admin routes ko protect karne ke liye middleware
// Expects header: Authorization: Bearer <token>
const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Not authorized. Please login.'
      });
    }

    const token = authHeader.split(' ')[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // decoded payload admin info req par attach kar do
    req.admin = decoded;

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Session expired or invalid token. Please login again.'
    });
  }
};

module.exports = { protect };
