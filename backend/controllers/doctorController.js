const asyncHandler = require('express-async-handler');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const User = require('../models/User');

/**
 * @desc    Get all verified doctors
 * @route   GET /api/doctors
 * @access  Public
 */
const getDoctors = asyncHandler(async (req, res) => {
  const { specialization, name, rating, page = 1, limit = 12, sortBy = 'rating' } = req.query;

  let query = { isVerified: true };
  let userQuery = {};

  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };
  if (rating) query['rating.average'] = { $gte: parseFloat(rating) };

  // If searching by name, find users first
  if (name) {
    const users = await User.find({ name: { $regex: name, $options: 'i' }, role: 'doctor' }).select('_id');
    query.user = { $in: users.map(u => u._id) };
  }

  const sortOptions = {
    rating: { 'rating.average': -1 },
    experience: { yearsOfExperience: -1 },
    fee: { consultationFee: 1 },
    appointments: { totalAppointments: -1 },
  };

  const total = await Doctor.countDocuments(query);
  const doctors = await Doctor.find(query)
    .populate('user', 'name email avatar phone gender')
    .populate('department', 'name')
    .sort(sortOptions[sortBy] || sortOptions.rating)
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  res.json({
    success: true,
    count: doctors.length,
    total,
    pages: Math.ceil(total / limit),
    currentPage: parseInt(page),
    doctors,
  });
});

/**
 * @desc    Get single doctor profile
 * @route   GET /api/doctors/:id
 * @access  Public
 */
const getDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id)
    .populate('user', 'name email avatar phone gender dateOfBirth')
    .populate('department', 'name description');

  if (!doctor) { res.status(404); throw new Error('Doctor not found'); }

  // Get recent reviews
  const reviews = await Appointment.find({
    doctor: doctor._id,
    'rating.score': { $exists: true },
    status: 'completed',
  })
    .populate('patient', 'name avatar')
    .select('rating appointmentDate')
    .sort({ 'rating.ratedAt': -1 })
    .limit(5);

  res.json({ success: true, doctor, reviews });
});

/**
 * @desc    Update doctor profile
 * @route   PUT /api/doctors/profile
 * @access  Doctor
 */
const updateDoctorProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['bio', 'specialization', 'subSpecialization', 'consultationFee',
    'yearsOfExperience', 'languages', 'hospitalAffiliation', 'clinicAddress',
    'qualifications', 'experience', 'isAcceptingPatients'];

  const updateData = {};
  allowedFields.forEach(field => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  const doctor = await Doctor.findOneAndUpdate(
    { user: req.user._id },
    updateData,
    { new: true, runValidators: true }
  ).populate('user', 'name email avatar');

  if (!doctor) { res.status(404); throw new Error('Doctor profile not found'); }

  res.json({ success: true, message: 'Profile updated', doctor });
});

/**
 * @desc    Set availability schedule
 * @route   POST /api/doctors/availability
 * @access  Doctor
 */
const setAvailability = asyncHandler(async (req, res) => {
  const { availability } = req.body;

  const doctor = await Doctor.findOneAndUpdate(
    { user: req.user._id },
    { availability },
    { new: true }
  );

  if (!doctor) { res.status(404); throw new Error('Doctor profile not found'); }

  res.json({ success: true, message: 'Availability updated', availability: doctor.availability });
});

/**
 * @desc    Get available time slots for a doctor on a date
 * @route   GET /api/doctors/:id/slots
 * @access  Public
 */
const getAvailableSlots = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date) { res.status(400); throw new Error('Date is required'); }

  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) { res.status(404); throw new Error('Doctor not found'); }

  const targetDate = new Date(date);
  const dayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][targetDate.getDay()];

  // Find availability for that day
  const dayAvailability = doctor.availability.find(a => a.day === dayName && a.isAvailable);

  if (!dayAvailability) {
    return res.json({ success: true, slots: [], message: 'Doctor is not available on this day' });
  }

  // Generate slots
  const slots = [];
  const [startH, startM] = dayAvailability.startTime.split(':').map(Number);
  const [endH, endM] = dayAvailability.endTime.split(':').map(Number);
  const duration = dayAvailability.slotDuration || 30;

  let currentMinutes = startH * 60 + startM;
  const endMinutes = endH * 60 + endM;

  while (currentMinutes + duration <= endMinutes) {
    const startStr = `${Math.floor(currentMinutes / 60).toString().padStart(2, '0')}:${(currentMinutes % 60).toString().padStart(2, '0')}`;
    const endStr = `${Math.floor((currentMinutes + duration) / 60).toString().padStart(2, '0')}:${((currentMinutes + duration) % 60).toString().padStart(2, '0')}`;
    slots.push({ start: startStr, end: endStr });
    currentMinutes += duration;
  }

  // Remove already booked slots
  const booked = await Appointment.find({
    doctor: req.params.id,
    appointmentDate: { $gte: new Date(date), $lt: new Date(new Date(date).getTime() + 86400000) },
    status: { $in: ['pending', 'confirmed'] },
  }).select('timeSlot');

  const bookedTimes = new Set(booked.map(a => a.timeSlot.start));
  const available = slots.map(slot => ({
    ...slot,
    isAvailable: !bookedTimes.has(slot.start),
  }));

  res.json({ success: true, slots: available, date, dayName });
});

/**
 * @desc    Get doctor dashboard stats
 * @route   GET /api/doctors/dashboard
 * @access  Doctor
 */
const getDoctorDashboard = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) { res.status(404); throw new Error('Doctor profile not found'); }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [todayAppts, pendingAppts, totalAppts, totalPatients] = await Promise.all([
    Appointment.countDocuments({ doctor: doctor._id, appointmentDate: { $gte: today, $lt: tomorrow }, status: { $in: ['confirmed', 'pending'] } }),
    Appointment.countDocuments({ doctor: doctor._id, status: 'pending' }),
    Appointment.countDocuments({ doctor: doctor._id }),
    Appointment.distinct('patient', { doctor: doctor._id }),
  ]);

  // Today's appointments with patient details
  const todaysAppointments = await Appointment.find({
    doctor: doctor._id,
    appointmentDate: { $gte: today, $lt: tomorrow },
    status: { $in: ['confirmed', 'pending', 'completed'] },
  })
    .populate('patient', 'name email avatar phone dateOfBirth')
    .sort({ 'timeSlot.start': 1 });

  // Weekly appointment stats
  const weekStart = new Date(today);
  weekStart.setDate(weekStart.getDate() - 6);
  const weeklyStats = await Appointment.aggregate([
    { $match: { doctor: doctor._id, appointmentDate: { $gte: weekStart }, status: { $ne: 'cancelled' } } },
    { $group: { _id: { $dayOfWeek: '$appointmentDate' }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    stats: {
      todayAppointments: todayAppts,
      pendingRequests: pendingAppts,
      totalAppointments: totalAppts,
      totalPatients: totalPatients.length,
      rating: doctor.rating,
    },
    todaysAppointments,
    weeklyStats,
    doctor,
  });
});

module.exports = { getDoctors, getDoctor, updateDoctorProfile, setAvailability, getAvailableSlots, getDoctorDashboard };
