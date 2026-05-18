// ── routes/appointments.js ────────────────────────────────────────────────────
const express = require('express');
const router = express.Router();
const { bookAppointment, getAppointments, getAppointment, updateAppointmentStatus, cancelAppointment, rateAppointment } = require('../controllers/appointmentController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, getAppointments);
router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/:id', protect, getAppointment);
router.put('/:id/status', protect, authorize('doctor', 'admin'), updateAppointmentStatus);
router.put('/:id/cancel', protect, authorize('patient'), cancelAppointment);
router.post('/:id/rate', protect, authorize('patient'), rateAppointment);

module.exports = router;
