const express = require('express');
const router = express.Router();
const {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  deleteAppointment,
  getStats
} = require('../controllers/adminAppointmentController');
const { protect } = require('../middleware/auth');

// Sabhi routes protected hain - JWT token chahiye
router.use(protect);

router.get('/stats/summary', getStats);
router.get('/', getAppointments);
router.get('/:id', getAppointmentById);
router.patch('/:id', updateAppointmentStatus);
router.delete('/:id', deleteAppointment);

module.exports = router;
