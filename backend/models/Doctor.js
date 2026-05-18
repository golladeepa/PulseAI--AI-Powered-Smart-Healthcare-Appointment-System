const mongoose = require('mongoose');

const availabilitySlotSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true,
  },
  startTime: { type: String, required: true }, // "09:00"
  endTime: { type: String, required: true },   // "17:00"
  slotDuration: { type: Number, default: 30 }, // minutes
  isAvailable: { type: Boolean, default: true },
  maxAppointments: { type: Number, default: 10 },
}, { _id: false });

const educationSchema = new mongoose.Schema({
  degree: { type: String, required: true },
  institution: { type: String, required: true },
  year: { type: Number, required: true },
}, { _id: false });

const experienceSchema = new mongoose.Schema({
  position: { type: String, required: true },
  hospital: { type: String, required: true },
  from: { type: Date, required: true },
  to: Date,
  current: { type: Boolean, default: false },
}, { _id: false });

const doctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  },
  registrationNumber: {
    type: String,
    required: [true, 'Medical registration number is required'],
    unique: true,
  },
  specialization: {
    type: String,
    required: [true, 'Specialization is required'],
  },
  subSpecialization: String,
  department: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
  },
  qualifications: [educationSchema],
  experience: [experienceSchema],
  yearsOfExperience: {
    type: Number,
    required: true,
    min: 0,
  },
  consultationFee: {
    type: Number,
    required: [true, 'Consultation fee is required'],
    min: 0,
  },
  availability: [availabilitySlotSchema],
  isVerified: {
    type: Boolean,
    default: false,
  },
  verifiedAt: Date,
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters'],
  },
  languages: [{ type: String }],
  rating: {
    average: { type: Number, default: 0, min: 0, max: 5 },
    count: { type: Number, default: 0 },
  },
  totalAppointments: { type: Number, default: 0 },
  hospitalAffiliation: String,
  clinicAddress: {
    street: String,
    city: String,
    state: String,
    country: { type: String, default: 'India' },
    zip: String,
  },
  documents: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now },
  }],
  isAcceptingPatients: { type: Boolean, default: true },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
doctorSchema.index({ specialization: 1, isVerified: 1 });
doctorSchema.index({ 'rating.average': -1 });
doctorSchema.index({ user: 1 });

// ── Virtual: Full profile ─────────────────────────────────────────────────────
doctorSchema.virtual('appointments', {
  ref: 'Appointment',
  localField: '_id',
  foreignField: 'doctor',
  justOne: false,
});

module.exports = mongoose.model('Doctor', doctorSchema);
