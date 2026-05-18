const asyncHandler = require('express-async-handler');
const PDFDocument = require('pdfkit');
const { MedicalRecord, Prescription } = require('../models/index');
const Doctor = require('../models/Doctor');

// ── Medical Records ────────────────────────────────────────────────────────────

const uploadMedicalRecord = asyncHandler(async (req, res) => {
  if (!req.file) { res.status(400); throw new Error('Please upload a file'); }

  const { title, type, description, appointmentId, tags } = req.body;

  const record = await MedicalRecord.create({
    patient: req.user._id,
    uploadedBy: req.user._id,
    appointment: appointmentId || null,
    title,
    type,
    description,
    fileUrl: `/uploads/medical-records/${req.file.filename}`,
    fileName: req.file.originalname,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    tags: tags ? JSON.parse(tags) : [],
  });

  res.status(201).json({ success: true, message: 'Record uploaded', record });
});

const getMyMedicalRecords = asyncHandler(async (req, res) => {
  const { type, page = 1, limit = 10 } = req.query;
  const query = { patient: req.user._id };
  if (type) query.type = type;

  const total = await MedicalRecord.countDocuments(query);
  const records = await MedicalRecord.find(query)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(parseInt(limit));

  res.json({ success: true, total, records });
});

const deleteMedicalRecord = asyncHandler(async (req, res) => {
  const record = await MedicalRecord.findById(req.params.id);
  if (!record) { res.status(404); throw new Error('Record not found'); }
  if (record.patient.toString() !== req.user._id.toString()) {
    res.status(403); throw new Error('Not authorized');
  }
  await record.deleteOne();
  res.json({ success: true, message: 'Record deleted' });
});

// ── Prescriptions ─────────────────────────────────────────────────────────────

const createPrescription = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findOne({ user: req.user._id });
  if (!doctor) { res.status(404); throw new Error('Doctor profile not found'); }

  const prescription = await Prescription.create({
    ...req.body,
    doctor: doctor._id,
  });

  // Link to appointment
  if (req.body.appointment) {
    const Appointment = require('../models/Appointment');
    await Appointment.findByIdAndUpdate(req.body.appointment, { prescription: prescription._id });
  }

  const populated = await Prescription.findById(prescription._id)
    .populate('patient', 'name email')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name' } });

  res.status(201).json({ success: true, message: 'Prescription created', prescription: populated });
});

const getMyPrescriptions = asyncHandler(async (req, res) => {
  const prescriptions = await Prescription.find({ patient: req.user._id, isActive: true })
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name avatar' } })
    .populate('appointment', 'appointmentDate')
    .sort({ createdAt: -1 });

  res.json({ success: true, prescriptions });
});

const generatePrescriptionPDF = asyncHandler(async (req, res) => {
  const prescription = await Prescription.findById(req.params.id)
    .populate('patient', 'name dateOfBirth gender bloodGroup')
    .populate({ path: 'doctor', populate: { path: 'user', select: 'name phone' } });

  if (!prescription) { res.status(404); throw new Error('Prescription not found'); }

  // Generate PDF
  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=prescription-${prescription._id}.pdf`);
  doc.pipe(res);

  // Header
  doc.rect(0, 0, doc.page.width, 80).fill('#1a73e8');
  doc.fillColor('white').fontSize(24).text('Smart Healthcare', 50, 20);
  doc.fontSize(12).text('Digital Prescription', 50, 50);

  // Doctor info
  doc.fillColor('#333').fontSize(14).text(`Dr. ${prescription.doctor.user.name}`, 50, 100);
  doc.fontSize(10).fillColor('#666').text(prescription.doctor.specialization, 50, 120);

  // Patient info box
  doc.rect(50, 150, 500, 80).stroke('#ddd');
  doc.fillColor('#333').fontSize(11)
    .text(`Patient: ${prescription.patient.name}`, 60, 165)
    .text(`Date: ${new Date(prescription.createdAt).toLocaleDateString()}`, 300, 165)
    .text(`Blood Group: ${prescription.patient.bloodGroup || 'N/A'}`, 60, 185)
    .text(`Gender: ${prescription.patient.gender || 'N/A'}`, 300, 185);

  // Diagnosis
  doc.fontSize(13).fillColor('#1a73e8').text('Diagnosis:', 50, 250);
  doc.fillColor('#333').fontSize(11).text(prescription.diagnosis, 50, 270, { width: 500 });

  // Medications
  doc.fontSize(13).fillColor('#1a73e8').text('Medications:', 50, 310);
  prescription.medications.forEach((med, i) => {
    const y = 335 + (i * 55);
    doc.rect(50, y, 500, 50).fill(i % 2 === 0 ? '#f5f9ff' : 'white');
    doc.fillColor('#333').fontSize(11)
      .text(`${i + 1}. ${med.name}`, 60, y + 8)
      .text(`Dosage: ${med.dosage}`, 60, y + 24)
      .text(`Frequency: ${med.frequency}`, 200, y + 24)
      .text(`Duration: ${med.duration || 'As directed'}`, 350, y + 24);
  });

  // Notes
  if (prescription.notes) {
    const notesY = 340 + (prescription.medications.length * 55);
    doc.fontSize(13).fillColor('#1a73e8').text('Notes:', 50, notesY);
    doc.fillColor('#333').fontSize(11).text(prescription.notes, 50, notesY + 20, { width: 500 });
  }

  // Footer
  doc.fillColor('#999').fontSize(9)
    .text('This is a digitally generated prescription from Smart Healthcare System', 50, 720, { align: 'center' });

  doc.end();
});

module.exports = {
  uploadMedicalRecord, getMyMedicalRecords, deleteMedicalRecord,
  createPrescription, getMyPrescriptions, generatePrescriptionPDF,
};
