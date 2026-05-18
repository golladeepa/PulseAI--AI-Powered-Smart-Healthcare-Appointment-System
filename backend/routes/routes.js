// ── routes/notifications.js ───────────────────────────────────────────────────
const express = require('express');
const notifRouter = express.Router();
const asyncHandler = require('express-async-handler');
const { Notification } = require('../models/index');
const { protect } = require('../middleware/auth');

notifRouter.get('/', protect, asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipient: req.user._id })
    .sort({ createdAt: -1 }).limit(50);
  const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  res.json({ success: true, notifications, unreadCount });
}));

notifRouter.put('/:id/read', protect, asyncHandler(async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true, readAt: new Date() });
  res.json({ success: true });
}));

notifRouter.put('/read-all', protect, asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipient: req.user._id, isRead: false }, { isRead: true, readAt: new Date() });
  res.json({ success: true, message: 'All notifications marked as read' });
}));

// ── routes/ai.js ──────────────────────────────────────────────────────────────
const aiRouter = express.Router();
const { checkSymptoms, predictHealthRisk, chatbot, recommendDoctors } = require('../controllers/aiController');
const { optionalAuth } = require('../middleware/auth');

aiRouter.post('/symptom-check', optionalAuth, checkSymptoms);
aiRouter.post('/health-risk', optionalAuth, predictHealthRisk);
aiRouter.post('/chat', optionalAuth, chatbot);
aiRouter.get('/recommend-doctors', optionalAuth, recommendDoctors);

// ── routes/medicalRecords.js ──────────────────────────────────────────────────
const recordsRouter = express.Router();
const { uploadMedicalRecord, getMyMedicalRecords, deleteMedicalRecord } = require('../controllers/recordsController');
const upload = require('../middleware/upload');

recordsRouter.get('/', protect, getMyMedicalRecords);
recordsRouter.post('/', protect, upload.single('medicalRecord'), uploadMedicalRecord);
recordsRouter.delete('/:id', protect, deleteMedicalRecord);

// ── routes/prescriptions.js ───────────────────────────────────────────────────
const prescrRouter = express.Router();
const { createPrescription, getMyPrescriptions, generatePrescriptionPDF } = require('../controllers/recordsController');
const { authorize } = require('../middleware/auth');

prescrRouter.get('/', protect, getMyPrescriptions);
prescrRouter.post('/', protect, authorize('doctor'), createPrescription);
prescrRouter.get('/:id/pdf', protect, generatePrescriptionPDF);

// ── routes/patients.js ────────────────────────────────────────────────────────
const patientsRouter = express.Router();
const asyncHandler2 = require('express-async-handler');
const User = require('../models/User');
const Appointment = require('../models/Appointment');

patientsRouter.get('/profile', protect, asyncHandler2(async (req, res) => {
  const user = await User.findById(req.user._id);
  const stats = {
    totalAppointments: await Appointment.countDocuments({ patient: req.user._id }),
    completedAppointments: await Appointment.countDocuments({ patient: req.user._id, status: 'completed' }),
    upcomingAppointments: await Appointment.countDocuments({
      patient: req.user._id,
      status: { $in: ['pending', 'confirmed'] },
      appointmentDate: { $gte: new Date() },
    }),
  };
  res.json({ success: true, user, stats });
}));

module.exports = { notifRouter, aiRouter, recordsRouter, prescrRouter, patientsRouter };
