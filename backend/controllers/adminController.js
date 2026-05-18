const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const { MedicalRecord, Notification, Department } = require('../models/index');

/**
 * @desc    Get admin dashboard analytics
 * @route   GET /api/admin/analytics
 * @access  Admin
 */
const getAnalytics = asyncHandler(async (req, res) => {
  const [totalUsers, totalDoctors, totalPatients, totalAppointments,
    pendingVerifications, activeAppointments] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments({ isVerified: true }),
    User.countDocuments({ role: 'patient' }),
    Appointment.countDocuments(),
    Doctor.countDocuments({ isVerified: false }),
    Appointment.countDocuments({ status: { $in: ['pending', 'confirmed'] } }),
  ]);

  // Monthly appointment trend (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyTrend = await Appointment.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
        count: { $sum: 1 },
        completed: { $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] } },
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Appointments by specialization
  const bySpecialization = await Appointment.aggregate([
    { $lookup: { from: 'doctors', localField: 'doctor', foreignField: '_id', as: 'doctorInfo' } },
    { $unwind: '$doctorInfo' },
    { $group: { _id: '$doctorInfo.specialization', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $limit: 8 },
  ]);

  // User registrations per month
  const userTrend = await User.aggregate([
    { $match: { createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' }, role: '$role' },
        count: { $sum: 1 }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Revenue (completed paid appointments)
  const revenue = await Appointment.aggregate([
    { $match: { status: 'completed', 'fee.isPaid': true } },
    { $group: { _id: { $month: '$completedAt' }, total: { $sum: '$fee.amount' } } },
  ]);

  res.json({
    success: true,
    overview: {
      totalUsers, totalDoctors, totalPatients, totalAppointments,
      pendingVerifications, activeAppointments,
    },
    monthlyTrend,
    bySpecialization,
    userTrend,
    revenue,
  });
});

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getUsers = asyncHandler(async (req, res) => {
  const { role, isActive, search, page = 1, limit = 20 } = req.query;

  const query = {};
  if (role) query.role = role;
  if (isActive !== undefined) query.isActive = isActive === 'true';
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
  ];

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  res.json({ success: true, total, pages: Math.ceil(total / limit), users });
});

/**
 * @desc    Block/unblock user
 * @route   PUT /api/admin/users/:id/toggle-block
 * @access  Admin
 */
const toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  if (user.role === 'admin') { res.status(400); throw new Error('Cannot block admin accounts'); }

  user.isActive = !user.isActive;
  await user.save();

  if (!user.isActive) {
    await Notification.create({
      recipient: user._id,
      title: 'Account Suspended',
      message: 'Your account has been suspended. Contact support for assistance.',
      type: 'account_blocked',
    });
  }

  res.json({ success: true, message: `User ${user.isActive ? 'unblocked' : 'blocked'} successfully`, user });
});

/**
 * @desc    Verify/reject doctor
 * @route   PUT /api/admin/doctors/:id/verify
 * @access  Admin
 */
const verifyDoctor = asyncHandler(async (req, res) => {
  const { action, reason } = req.body; // action: 'verify' | 'reject'
  const doctor = await Doctor.findById(req.params.id).populate('user', 'name email');

  if (!doctor) { res.status(404); throw new Error('Doctor not found'); }

  if (action === 'verify') {
    doctor.isVerified = true;
    doctor.verifiedAt = new Date();
    doctor.verifiedBy = req.user._id;
    await doctor.save();

    await Notification.create({
      recipient: doctor.user._id,
      title: 'Account Verified! 🎉',
      message: 'Your doctor account has been verified. You can now receive appointments.',
      type: 'doctor_verified',
    });

    sendEmail?.({
      to: doctor.user.email,
      subject: 'Your Account is Verified',
      html: `<h2>Congratulations, Dr. ${doctor.user.name}!</h2><p>Your account has been verified. Patients can now book appointments with you.</p>`,
    }).catch(console.error);
  } else if (action === 'reject') {
    doctor.isVerified = false;
    await doctor.save();

    await Notification.create({
      recipient: doctor.user._id,
      title: 'Verification Request Rejected',
      message: reason || 'Your verification request was rejected. Please resubmit with valid credentials.',
      type: 'general',
    });
  }

  res.json({ success: true, message: `Doctor ${action}d successfully`, doctor });
});

/**
 * @desc    Get unverified doctors
 * @route   GET /api/admin/doctors/pending
 * @access  Admin
 */
const getPendingDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.find({ isVerified: false })
    .populate('user', 'name email phone createdAt avatar')
    .sort({ createdAt: -1 });

  res.json({ success: true, count: doctors.length, doctors });
});

/**
 * @desc    Manage departments
 * @route   POST /api/admin/departments
 * @access  Admin
 */
const createDepartment = asyncHandler(async (req, res) => {
  const department = await Department.create(req.body);
  res.status(201).json({ success: true, department });
});

const getDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find({ isActive: true })
    .populate('headDoctor', 'user specialization')
    .sort({ name: 1 });
  res.json({ success: true, departments });
});

module.exports = { getAnalytics, getUsers, toggleBlockUser, verifyDoctor, getPendingDoctors, createDepartment, getDepartments };
