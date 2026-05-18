const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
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
  appointmentDate: {
    type: Date,
    required: [true, 'Appointment date is required'],
  },
  timeSlot: {
    start: { type: String, required: true },
    end: { type: String, required: true },
  },
  type: {
    type: String,
    enum: ['in-person', 'video', 'phone'],
    default: 'in-person',
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed', 'no-show', 'rescheduled'],
    default: 'pending',
  },
  symptoms: [{
    type: String,
    trim: true,
  }],
  notes: {
    type: String,
    maxlength: [500, 'Notes cannot exceed 500 characters'],
  },
  consultationNotes: {
    type: String,
    maxlength: [2000, 'Consultation notes cannot exceed 2000 characters'],
  },
  diagnosis: String,
  followUpDate: Date,
  cancellationReason: String,
  cancelledBy: {
    type: String,
    enum: ['patient', 'doctor', 'admin', 'system'],
  },
  cancelledAt: Date,
  confirmedAt: Date,
  completedAt: Date,
  // Payment info
  fee: {
    amount: Number,
    currency: { type: String, default: 'INR' },
    isPaid: { type: Boolean, default: false },
    paidAt: Date,
    paymentMethod: String,
    transactionId: String,
  },
  // Video consultation
  videoRoom: {
    roomId: String,
    token: String,
  },
  rating: {
    score: { type: Number, min: 1, max: 5 },
    review: String,
    ratedAt: Date,
  },
  // AI-generated metadata
  aiSuggestedSpecialization: String,
  urgencyLevel: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'low',
  },
  reminderSent: { type: Boolean, default: false },
  prescription: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Prescription',
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// ── Indexes ───────────────────────────────────────────────────────────────────
appointmentSchema.index({ patient: 1, status: 1 });
appointmentSchema.index({ doctor: 1, appointmentDate: 1 });
appointmentSchema.index({ appointmentDate: 1, status: 1 });
appointmentSchema.index({ status: 1, 'fee.isPaid': 1 });

// ── Pre-save: Set fee from doctor profile ─────────────────────────────────────
appointmentSchema.pre('save', async function (next) {
  if (this.isNew && !this.fee?.amount) {
    try {
      const Doctor = mongoose.model('Doctor');
      const doctor = await Doctor.findById(this.doctor).select('consultationFee');
      if (doctor) {
        this.fee = { amount: doctor.consultationFee, currency: 'INR', isPaid: false };
      }
    } catch (err) {
      // Non-blocking
    }
  }
  next();
});

// ── Virtual: Duration ─────────────────────────────────────────────────────────
appointmentSchema.virtual('duration').get(function () {
  if (!this.timeSlot?.start || !this.timeSlot?.end) return null;
  const [sh, sm] = this.timeSlot.start.split(':').map(Number);
  const [eh, em] = this.timeSlot.end.split(':').map(Number);
  return (eh * 60 + em) - (sh * 60 + sm);
});

module.exports = mongoose.model('Appointment', appointmentSchema);
