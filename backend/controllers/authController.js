const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// @desc   Admin login
// @route  POST /api/admin/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required'
      });
    }

    // Env me set admin credentials se match karo
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

    if (!adminEmail || !adminPasswordHash) {
      console.error('❌ ADMIN_EMAIL / ADMIN_PASSWORD_HASH not set in .env');
      return res.status(500).json({
        success: false,
        error: 'Admin login not configured on server'
      });
    }

    if (email.trim().toLowerCase() !== adminEmail.trim().toLowerCase()) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const isMatch = await bcrypt.compare(password, adminPasswordHash);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        error: 'Invalid email or password'
      });
    }

    const token = jwt.sign(
      { email: adminEmail, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
    );

    res.status(200).json({
      success: true,
      message: 'Login successful',
      token
    });

  } catch (error) {
    console.error('❌ Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc   Get currently logged-in admin info (token check)
// @route  GET /api/admin/me
const getMe = (req, res) => {
  res.status(200).json({
    success: true,
    admin: req.admin
  });
};

module.exports = { login, getMe };
