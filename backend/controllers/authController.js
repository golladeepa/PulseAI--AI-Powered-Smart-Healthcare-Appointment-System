const asyncHandler = require('express-async-handler');
const crypto = require('crypto');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { Notification } = require('../models/index');
const { sendEmail } = require('../utils/email');

// Helper: Send token response
const sendTokenResponse = (user, statusCode, res, message = 'Success') => {
  const token = user.getSignedJwtToken();
  const cookieOptions = {
    expires: new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRE || 7) * 24 * 60 * 60 * 1000),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  };

  res.status(statusCode)
    .cookie('token', token, cookieOptions)
    .json({
      success: true,
      message,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar,
        phone: user.phone,
      },
    });
};

/**
 * @desc    Register user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, phone, specialization, registrationNumber, yearsOfExperience, consultationFee } = req.body;

  // Check if user exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    res.status(400);
    throw new Error('Email already registered');
  }

  // Create user
  const user = await User.create({ name, email, password, role: role || 'patient', phone });

  // If registering as doctor, create doctor profile
  if (role === 'doctor') {
    if (!specialization || !registrationNumber) {
      await User.findByIdAndDelete(user._id);
      res.status(400);
      throw new Error('Specialization and registration number required for doctor registration');
    }

    await Doctor.create({
      user: user._id,
      specialization,
      registrationNumber,
      yearsOfExperience: yearsOfExperience || 0,
      consultationFee: consultationFee || 500,
      isVerified: false,
    });
  }

  // Send welcome notification
  await Notification.create({
    recipient: user._id,
    title: 'Welcome to Smart Healthcare!',
    message: `Hello ${name}, your account has been created successfully.`,
    type: 'general',
  });

  // Send welcome email (non-blocking)
  sendEmail({
    to: email,
    subject: 'Welcome to Smart Healthcare System',
    html: `<h1>Welcome, ${name}!</h1><p>Your account has been created. ${role === 'doctor' ? 'Your credentials are pending admin verification.' : 'You can now book appointments.'}</p>`,
  }).catch(console.error);

  sendTokenResponse(user, 201, res, 'Registration successful');
});

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  if (!user.isActive) {
    res.status(403);
    throw new Error('Account blocked. Contact support at support@healthcare.com');
  }

  // Update last login
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res, 'Login successful');
});

/**
 * @desc    Get current logged in user
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);

  let profile = null;
  if (user.role === 'doctor') {
    profile = await Doctor.findOne({ user: user._id })
      .populate('department', 'name')
      .select('-documents');
  }

  res.json({
    success: true,
    user: {
      ...user.toObject(),
      doctorProfile: profile,
    },
  });
});

/**
 * @desc    Update password
 * @route   PUT /api/auth/password
 * @access  Private
 */
const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user.id).select('+password');

  if (!(await user.matchPassword(currentPassword))) {
    res.status(401);
    throw new Error('Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();

  sendTokenResponse(user, 200, res, 'Password updated successfully');
});

/**
 * @desc    Update profile
 * @route   PUT /api/auth/profile
 * @access  Private
 */
const updateProfile = asyncHandler(async (req, res) => {
  const fieldsToUpdate = ['name', 'phone', 'address', 'dateOfBirth', 'gender', 'bloodGroup', 'emergencyContact', 'notificationPreferences'];

  const updateData = {};
  fieldsToUpdate.forEach(field => {
    if (req.body[field] !== undefined) updateData[field] = req.body[field];
  });

  // Handle avatar upload
  if (req.file) {
    updateData.avatar = `/uploads/avatars/${req.file.filename}`;
  }

  const user = await User.findByIdAndUpdate(req.user.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.json({ success: true, message: 'Profile updated successfully', user });
});

/**
 * @desc    Logout (clear cookie)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = asyncHandler(async (req, res) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.json({ success: true, message: 'Logged out successfully' });
});

module.exports = { register, login, getMe, updatePassword, updateProfile, logout };
