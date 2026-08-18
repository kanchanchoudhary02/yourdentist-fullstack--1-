const Appointment = require('../models/Appointment');

// @desc   Get all appointments (filter, search, pagination support)
// @route  GET /api/admin/appointments
// Query params: status, search, page, limit, sort
const getAppointments = async (req, res) => {
  try {
    const { status, search, page = 1, limit = 20, sort = '-createdAt' } = req.query;

    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (search) {
      // Naam, phone ya email me search karo
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const pageNum = Math.max(parseInt(page, 10) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const skip = (pageNum - 1) * limitNum;

    const [appointments, total] = await Promise.all([
      Appointment.find(filter).sort(sort).skip(skip).limit(limitNum),
      Appointment.countDocuments(filter)
    ]);

    res.status(200).json({
      success: true,
      count: appointments.length,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
      data: appointments
    });

  } catch (error) {
    console.error('❌ Error fetching appointments:', error);
    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc   Get single appointment by id
// @route  GET /api/admin/appointments/:id
const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    res.status(200).json({
      success: true,
      data: appointment
    });

  } catch (error) {
    console.error('❌ Error fetching appointment:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid appointment id'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc   Update appointment status
// @route  PATCH /api/admin/appointments/:id
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: `Status must be one of: ${allowedStatuses.join(', ')}`
      });
    }

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status, updatedAt: Date.now() },
      { new: true, runValidators: true }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment status updated',
      data: appointment
    });

  } catch (error) {
    console.error('❌ Error updating appointment:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid appointment id'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc   Delete an appointment
// @route  DELETE /api/admin/appointments/:id
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndDelete(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        error: 'Appointment not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Appointment deleted successfully'
    });

  } catch (error) {
    console.error('❌ Error deleting appointment:', error);

    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid appointment id'
      });
    }

    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

// @desc   Dashboard stats - counts by status, today's appointments
// @route  GET /api/admin/appointments/stats/summary
const getStats = async (req, res) => {
  try {
    const [total, pending, confirmed, cancelled, completed] = await Promise.all([
      Appointment.countDocuments(),
      Appointment.countDocuments({ status: 'pending' }),
      Appointment.countDocuments({ status: 'confirmed' }),
      Appointment.countDocuments({ status: 'cancelled' }),
      Appointment.countDocuments({ status: 'completed' })
    ]);

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    const todayCount = await Appointment.countDocuments({
      createdAt: { $gte: startOfDay, $lte: endOfDay }
    });

    res.status(200).json({
      success: true,
      data: {
        total,
        pending,
        confirmed,
        cancelled,
        completed,
        today: todayCount
      }
    });

  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: 'Something went wrong. Please try again later.'
    });
  }
};

module.exports = {
  getAppointments,
  getAppointmentById,
  updateAppointmentStatus,
  deleteAppointment,
  getStats
};
