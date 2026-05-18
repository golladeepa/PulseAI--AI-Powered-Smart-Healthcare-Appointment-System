const asyncHandler = require('express-async-handler');
const axios = require('axios');

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

/**
 * @desc    AI Symptom Checker
 * @route   POST /api/ai/symptom-check
 * @access  Public
 */
const checkSymptoms = asyncHandler(async (req, res) => {
  const { symptoms } = req.body;

  if (!symptoms || !Array.isArray(symptoms) || symptoms.length === 0) {
    res.status(400); throw new Error('Please provide at least one symptom');
  }

  try {
    const aiResponse = await axios.post(`${AI_URL}/predict/symptoms`, { symptoms }, { timeout: 10000 });
    res.json({ success: true, ...aiResponse.data });
  } catch (err) {
    // Fallback: rule-based symptom checker if AI service is down
    const result = ruleBasedSymptomCheck(symptoms);
    res.json({ success: true, source: 'fallback', ...result });
  }
});

/**
 * @desc    Health Risk Prediction
 * @route   POST /api/ai/health-risk
 * @access  Private
 */
const predictHealthRisk = asyncHandler(async (req, res) => {
  const { age, bmi, bloodPressure, glucose, insulin, skinThickness, dpf, pregnancies } = req.body;

  try {
    const aiResponse = await axios.post(`${AI_URL}/predict/health-risk`, req.body, { timeout: 10000 });
    res.json({ success: true, ...aiResponse.data });
  } catch (err) {
    res.json({
      success: true,
      source: 'fallback',
      diabetesRisk: calculateDiabetesRisk({ age, bmi, glucose }),
      heartRisk: calculateHeartRisk({ age, bmi, bloodPressure }),
    });
  }
});

/**
 * @desc    AI Chatbot
 * @route   POST /api/ai/chat
 * @access  Public
 */
const chatbot = asyncHandler(async (req, res) => {
  const { message, conversationHistory = [] } = req.body;

  if (!message) { res.status(400); throw new Error('Message is required'); }

  try {
    const aiResponse = await axios.post(`${AI_URL}/chat`, {
      message, conversationHistory
    }, { timeout: 15000 });
    res.json({ success: true, ...aiResponse.data });
  } catch {
    // Fallback rule-based chatbot
    const reply = ruleBasedChatbot(message);
    res.json({ success: true, source: 'fallback', reply });
  }
});

/**
 * @desc    Smart doctor recommendation
 * @route   GET /api/ai/recommend-doctors
 * @access  Public
 */
const recommendDoctors = asyncHandler(async (req, res) => {
  const { specialization, location, urgency } = req.query;
  const Doctor = require('../models/Doctor');
  const Appointment = require('../models/Appointment');

  let query = { isVerified: true, isAcceptingPatients: true };
  if (specialization) query.specialization = { $regex: specialization, $options: 'i' };

  const doctors = await Doctor.find(query)
    .populate('user', 'name avatar')
    .sort({ 'rating.average': -1, 'yearsOfExperience': -1 })
    .limit(10);

  // Calculate availability score (fewer appointments = more available)
  const today = new Date();
  const recommendations = await Promise.all(doctors.map(async (doctor) => {
    const todayCount = await Appointment.countDocuments({
      doctor: doctor._id,
      appointmentDate: { $gte: today },
      status: { $in: ['pending', 'confirmed'] },
    });

    const availabilityScore = Math.max(0, 10 - todayCount);
    const overallScore = (doctor.rating.average * 2) + (availabilityScore * 0.5) + (Math.min(doctor.yearsOfExperience, 20) * 0.1);

    return {
      doctor,
      availabilityScore,
      pendingAppointments: todayCount,
      estimatedWaitDays: Math.ceil(todayCount / 3),
      score: Math.round(overallScore * 10) / 10,
    };
  }));

  recommendations.sort((a, b) => b.score - a.score);

  res.json({ success: true, recommendations: recommendations.slice(0, 5) });
});

// ── Fallback Functions ────────────────────────────────────────────────────────

const symptomDiseaseMap = {
  'fever,cough,fatigue': { disease: 'Influenza/Viral Infection', specialization: 'General Physician', urgency: 'medium' },
  'chest pain,shortness of breath': { disease: 'Cardiac Issues', specialization: 'Cardiologist', urgency: 'high' },
  'headache,nausea,vomiting': { disease: 'Migraine/Neurological', specialization: 'Neurologist', urgency: 'medium' },
  'joint pain,swelling': { disease: 'Arthritis/Rheumatological', specialization: 'Rheumatologist', urgency: 'low' },
  'skin rash,itching': { disease: 'Dermatological Condition', specialization: 'Dermatologist', urgency: 'low' },
  'abdominal pain,diarrhea': { disease: 'Gastrointestinal Issue', specialization: 'Gastroenterologist', urgency: 'medium' },
  'blurred vision,eye pain': { disease: 'Eye Condition', specialization: 'Ophthalmologist', urgency: 'medium' },
  'frequent urination,excessive thirst': { disease: 'Possible Diabetes', specialization: 'Endocrinologist', urgency: 'medium' },
};

function ruleBasedSymptomCheck(symptoms) {
  const symptomStr = symptoms.join(',').toLowerCase();

  for (const [key, value] of Object.entries(symptomDiseaseMap)) {
    const keywords = key.split(',');
    const matchCount = keywords.filter(kw => symptomStr.includes(kw)).length;
    if (matchCount >= Math.ceil(keywords.length * 0.5)) {
      return { ...value, confidence: (matchCount / keywords.length) * 100, matchedSymptoms: symptoms };
    }
  }

  return {
    disease: 'General Condition — Requires Examination',
    specialization: 'General Physician',
    urgency: 'low',
    confidence: 40,
    matchedSymptoms: symptoms,
    note: 'Please consult a general physician for proper diagnosis.',
  };
}

function calculateDiabetesRisk({ age, bmi, glucose }) {
  let risk = 0;
  if (age > 45) risk += 20;
  if (bmi > 30) risk += 25;
  if (glucose > 126) risk += 40;
  else if (glucose > 100) risk += 20;
  return { percentage: Math.min(risk, 95), level: risk > 60 ? 'High' : risk > 30 ? 'Medium' : 'Low' };
}

function calculateHeartRisk({ age, bmi, bloodPressure }) {
  let risk = 0;
  if (age > 50) risk += 25;
  if (bmi > 30) risk += 20;
  const [sys] = (bloodPressure || '').split('/').map(Number);
  if (sys > 140) risk += 35;
  else if (sys > 120) risk += 15;
  return { percentage: Math.min(risk, 95), level: risk > 60 ? 'High' : risk > 30 ? 'Medium' : 'Low' };
}

function ruleBasedChatbot(message) {
  const msg = message.toLowerCase();

  if (msg.includes('book') || msg.includes('appointment')) {
    return "To book an appointment: 1) Search for a doctor by specialization, 2) View their profile and availability, 3) Select a time slot, 4) Confirm your booking. Would you like me to help you find a doctor?";
  }
  if (msg.includes('cancel')) {
    return "To cancel an appointment, go to My Appointments in your dashboard, find the appointment, and click 'Cancel'. Note: Cancellations must be made at least 24 hours in advance.";
  }
  if (msg.includes('emergency')) {
    return "⚠️ For medical emergencies, please call 108 (India) immediately or visit your nearest emergency room. Don't delay emergency care!";
  }
  if (msg.includes('prescription')) {
    return "You can view your prescriptions in the 'My Prescriptions' section of your patient dashboard. Doctors upload digital prescriptions after consultations.";
  }
  if (msg.includes('doctor')) {
    return "You can search for doctors by specialization using our Doctor Search feature. Filter by rating, experience, or consultation fee to find the best match.";
  }
  return "I'm here to help! You can ask me about booking appointments, finding doctors, understanding prescriptions, or navigating the platform. What would you like to know?";
}

module.exports = { checkSymptoms, predictHealthRisk, chatbot, recommendDoctors };
