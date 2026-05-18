const mongoose = require('mongoose');

// ── Medical Record ─────────────────────────────────────────────────────────────
const medicalRecordSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
  },
  title: {
    type: String,
    required: [true, 'Record title is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['lab_report', 'xray', 'mri', 'ct_scan', 'ecg', 'prescription', 'discharge_summary', 'vaccination', 'other'],
    required: true,
  },
  description: String,
  fileUrl: {
    type: String,
    required: true,
  },
  fileName: String,
  fileSize: Number,
  mimeType: String,
  isPrivate: { type: Boolean, default: false },
  tags: [String],
  extractedText: String, // OCR output
}, {
  timestamps: true,
});

medicalRecordSchema.index({ patient: 1, type: 1 });
medicalRecordSchema.index({ patient: 1, createdAt: -1 });

// ── Prescription ──────────────────────────────────────────────────────────────
const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, required: true },
  frequency: { type: String, required: true },
  duration: String,
  instructions: String,
  refills: { type: Number, default: 0 },
}, { _id: false });

const prescriptionSchema = new mongoose.Schema({
  appointment: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Appointment',
    required: true,
  },
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true,
  },
  medications: [medicationSchema],
  diagnosis: {
    type: String,
    required: true,
  },
  notes: String,
  advice: String,
  followUpDate: Date,
  validUntil: Date,
  pdfUrl: String,
  isActive: { type: Boolean, default: true },
}, {
  timestamps: true,
});

prescriptionSchema.index({ patient: 1, createdAt: -1 });
prescriptionSchema.index({ appointment: 1 });

// ── Notification ──────────────────────────────────────────────────────────────
const notificationSchema = new mongoose.Schema({
  recipient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    enum: ['appointment_booked', 'appointment_confirmed', 'appointment_cancelled',
           'appointment_reminder', 'prescription_ready', 'record_uploaded',
           'doctor_verified', 'account_blocked', 'system', 'general'],
    required: true,
  },
  isRead: { type: Boolean, default: false },
  readAt: Date,
  data: mongoose.Schema.Types.Mixed, // Extra context data
  actionUrl: String,
}, {
  timestamps: true,
});

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

// ── Department ────────────────────────────────────────────────────────────────
const departmentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Department name is required'],
    unique: true,
    trim: true,
  },
  description: String,
  icon: String,
  color: String,
  headDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
  },
  isActive: { type: Boolean, default: true },
  specializations: [String],
}, {
  timestamps: true,
});

module.exports = {
  MedicalRecord: mongoose.model('MedicalRecord', medicalRecordSchema),
  Prescription: mongoose.model('Prescription', prescriptionSchema),
  Notification: mongoose.model('Notification', notificationSchema),
  Department: mongoose.model('Department', departmentSchema),
};
