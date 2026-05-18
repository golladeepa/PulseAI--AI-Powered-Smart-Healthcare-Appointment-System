const asyncHandler = require('express-async-handler');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const { Notification } = require('../models/index');
const { sendEmail } = require('../utils/email');

/**
 * @desc    Book appointment
 * @route   POST /api/appointments
 * @access  Patient
 */
const bookAppointment = asyncHandler(async (req, res) => {
  const { doctorId, appointmentDate, timeSlot, type, symptoms, notes } = req.body;

  // Verify doctor exists and is verified
  const doctor = await Doctor.findById(doctorId).populate('user', 'name email');
  if (!doctor) {
    res.status(404); throw new Error('Doctor not found');
  }
  if (!doctor.isVerified) {
    res.status(400); throw new Error('Doctor is not yet verified');
  }
  if (!doctor.isAcceptingPatients) {
    res.status(400); throw new Error('Doctor is not accepting new patients');
  }

  // Check for conflicting appointments
  const conflict = await Appointment.findOne({
    doctor: doctorId,
    appointmentDate: new Date(appointmentDate),
    'timeSlot.start': timeSlot.start,
    status: { $in: ['pending', 'confirmed'] },
  });

  if (conflict) {
    res.status(409); throw new Error('This time slot is already booked');
  }

  // Create appointment
  const appointment = await Appointment.create({
    patient: req.user._id,
    doctor: doctorId,
    appointmentDate: new Date(appointmentDate),
    timeSlot,
    type: type || 'in-person',
    symptoms: symptoms || [],
    notes,
    fee: { amount: doctor.consultationFee, currency: 'INR', isPaid: false },
  });

  const populated = await Appointment.findById(appointment._id)
    .populate('patient', 'name email phone')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } });

  // Notify doctor
  await Notification.create({
    recipient: doctor.user._id,
    title: 'New Appointment Request',
    message: `${req.user.name} has booked an appointment for ${new Date(appointmentDate).toDateString()} at ${timeSlot.start}`,
    type: 'appointment_booked',
    data: { appointmentId: appointment._id },
    actionUrl: `/doctor/appointments/${appointment._id}`,
  });

  // Email doctor
  sendEmail({
    to: doctor.user.email,
    subject: 'New Appointment Request',
    html: `<h2>New Appointment Request</h2><p>Patient: <b>${req.user.name}</b></p><p>Date: ${new Date(appointmentDate).toDateString()}</p><p>Time: ${timeSlot.start} - ${timeSlot.end}</p>`,
  }).catch(console.error);

  res.status(201).json({ success: true, message: 'Appointment booked successfully', appointment: populated });
});

/**
 * @desc    Get appointments (patient sees theirs, doctor sees theirs, admin sees all)
 * @route   GET /api/appointments
 * @access  Private
 */
const getAppointments = asyncHandler(async (req, res) => {
  const { status, startDate, endDate, page = 1, limit = 10 } = req.query;

  let query = {};

  if (req.user.role === 'patient') {
    query.patient = req.user._id;
  } else if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (!doctor) { res.status(404); throw new Error('Doctor profile not found'); }
    query.doctor = doctor._id;
  }
  // Admin sees all

  if (status) query.status = status;
  if (startDate || endDate) {
    query.appointmentDate = {};
    if (startDate) query.appointmentDate.$gte = new Date(startDate);
    if (endDate) query.appointmentDate.$lte = new Date(endDate);
  }

  const total = await Appointment.countDocuments(query);
  const appointments = await Appointment.find(query)
    .populate('patient', 'name email phone avatar')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email avatar' } })
    .populate('prescription')
    .sort({ appointmentDate: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  res.json({
    success: true,
    count: appointments.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: parseInt(page),
    appointments,
  });
});

/**
 * @desc    Get single appointment
 * @route   GET /api/appointments/:id
 * @access  Private
 */
const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email phone dateOfBirth gender bloodGroup')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } })
    .populate('prescription');

  if (!appointment) { res.status(404); throw new Error('Appointment not found'); }

  // Access control
  const isPatient = req.user.role === 'patient' && appointment.patient._id.toString() === req.user._id.toString();
  const isDoctor = req.user.role === 'doctor';
  const isAdmin = req.user.role === 'admin';

  if (!isPatient && !isDoctor && !isAdmin) {
    res.status(403); throw new Error('Not authorized to view this appointment');
  }

  res.json({ success: true, appointment });
});

/**
 * @desc    Update appointment status (doctor accepts/rejects)
 * @route   PUT /api/appointments/:id/status
 * @access  Doctor/Admin
 */
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, consultationNotes, diagnosis, cancellationReason } = req.body;
  const appointment = await Appointment.findById(req.params.id)
    .populate('patient', 'name email');

  if (!appointment) { res.status(404); throw new Error('Appointment not found'); }

  // If doctor, verify it's their appointment
  if (req.user.role === 'doctor') {
    const doctor = await Doctor.findOne({ user: req.user._id });
    if (appointment.doctor.toString() !== doctor._id.toString()) {
      res.status(403); throw new Error('Not authorized');
    }
  }

  const validTransitions = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['completed', 'cancelled', 'no-show'],
    completed: [],
    cancelled: [],
  };

  if (!validTransitions[appointment.status]?.includes(status)) {
    res.status(400);
    throw new Error(`Cannot transition from '${appointment.status}' to '${status}'`);
  }

  // Update fields
  appointment.status = status;
  if (status === 'confirmed') appointment.confirmedAt = new Date();
  if (status === 'completed') {
    appointment.completedAt = new Date();
    if (consultationNotes) appointment.consultationNotes = consultationNotes;
    if (diagnosis) appointment.diagnosis = diagnosis;
  }
  if (['cancelled', 'no-show'].includes(status)) {
    appointment.cancellationReason = cancellationReason;
    appointment.cancelledAt = new Date();
    appointment.cancelledBy = req.user.role;
  }

  await appointment.save();

  // Notify patient
  const notifMap = {
    confirmed: { title: 'Appointment Confirmed', type: 'appointment_confirmed' },
    cancelled: { title: 'Appointment Cancelled', type: 'appointment_cancelled' },
    completed: { title: 'Appointment Completed', type: 'general' },
  };

  if (notifMap[status]) {
    await Notification.create({
      recipient: appointment.patient._id,
      title: notifMap[status].title,
      message: `Your appointment on ${appointment.appointmentDate.toDateString()} at ${appointment.timeSlot.start} has been ${status}.`,
      type: notifMap[status].type,
      data: { appointmentId: appointment._id },
    });
  }

  res.json({ success: true, message: `Appointment ${status}`, appointment });
});

/**
 * @desc    Cancel appointment (patient)
 * @route   PUT /api/appointments/:id/cancel
 * @access  Patient
 */
const cancelAppointment = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const appointment = await Appointment.findById(req.params.id)
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name email' } });

  if (!appointment) { res.status(404); throw new Error('Appointment not found'); }
  if (appointment.patient.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  if (['completed', 'cancelled'].includes(appointment.status)) {
    res.status(400); throw new Error(`Appointment is already ${appointment.status}`);
  }

  // Check 24h cancellation policy
  const hoursDiff = (new Date(appointment.appointmentDate) - Date.now()) / (1000 * 60 * 60);
  if (hoursDiff < 24) {
    res.status(400);
    throw new Error('Appointments must be cancelled at least 24 hours in advance');
  }

  appointment.status = 'cancelled';
  appointment.cancellationReason = reason || 'Cancelled by patient';
  appointment.cancelledAt = new Date();
  appointment.cancelledBy = 'patient';
  await appointment.save();

  // Notify doctor
  await Notification.create({
    recipient: appointment.doctor.user._id,
    title: 'Appointment Cancelled',
    message: `${req.user.name} has cancelled the appointment on ${appointment.appointmentDate.toDateString()}.`,
    type: 'appointment_cancelled',
  });

  res.json({ success: true, message: 'Appointment cancelled successfully', appointment });
});

/**
 * @desc    Rate appointment
 * @route   POST /api/appointments/:id/rate
 * @access  Patient
 */
const rateAppointment = asyncHandler(async (req, res) => {
  const { score, review } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) { res.status(404); throw new Error('Appointment not found'); }
  if (appointment.patient.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  if (appointment.status !== 'completed') {
    res.status(400); throw new Error('Can only rate completed appointments');
  }
  if (appointment.rating?.score) {
    res.status(400); throw new Error('Appointment already rated');
  }

  appointment.rating = { score, review, ratedAt: new Date() };
  await appointment.save();

  // Update doctor rating average
  const allRatings = await Appointment.find({
    doctor: appointment.doctor,
    'rating.score': { $exists: true },
  }).select('rating.score');

  const avg = allRatings.reduce((sum, a) => sum + a.rating.score, 0) / allRatings.length;

  await Doctor.findByIdAndUpdate(appointment.doctor, {
    'rating.average': Math.round(avg * 10) / 10,
    'rating.count': allRatings.length,
  });

  res.json({ success: true, message: 'Rating submitted', appointment });
});

module.exports = { bookAppointment, getAppointments, getAppointment, updateAppointmentStatus, cancelAppointment, rateAppointment };
