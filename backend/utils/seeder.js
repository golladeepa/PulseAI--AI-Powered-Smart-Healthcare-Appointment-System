const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { Department } = require('../models/index');

const departments = [
  { name: 'Cardiology', description: 'Heart and cardiovascular system', icon: '❤️', color: '#e74c3c', specializations: ['Cardiologist', 'Cardiac Surgeon'] },
  { name: 'Neurology', description: 'Brain and nervous system', icon: '🧠', color: '#9b59b6', specializations: ['Neurologist', 'Neurosurgeon'] },
  { name: 'Orthopedics', description: 'Bones, joints, and muscles', icon: '🦴', color: '#e67e22', specializations: ['Orthopedic Surgeon', 'Sports Medicine'] },
  { name: 'Dermatology', description: 'Skin, hair, and nails', icon: '🌿', color: '#27ae60', specializations: ['Dermatologist', 'Cosmetic Dermatologist'] },
  { name: 'Pediatrics', description: 'Children health care', icon: '👶', color: '#3498db', specializations: ['Pediatrician', 'Neonatologist'] },
  { name: 'Gynecology', description: "Women's reproductive health", icon: '🌸', color: '#e91e63', specializations: ['Gynecologist', 'Obstetrician'] },
  { name: 'General Medicine', description: 'General health and primary care', icon: '🏥', color: '#1a73e8', specializations: ['General Physician', 'Internist'] },
  { name: 'Psychiatry', description: 'Mental health and wellness', icon: '🧘', color: '#00bcd4', specializations: ['Psychiatrist', 'Psychologist'] },
];

const sampleDoctors = [
  { name: 'Dr. Arjun Mehta', email: 'arjun.mehta@hospital.com', specialization: 'Cardiologist', yearsOfExperience: 15, consultationFee: 800, rating: { average: 4.8, count: 124 } },
  { name: 'Dr. Priya Sharma', email: 'priya.sharma@hospital.com', specialization: 'Neurologist', yearsOfExperience: 12, consultationFee: 900, rating: { average: 4.9, count: 98 } },
  { name: 'Dr. Rahul Gupta', email: 'rahul.gupta@hospital.com', specialization: 'Orthopedic Surgeon', yearsOfExperience: 8, consultationFee: 700, rating: { average: 4.6, count: 76 } },
  { name: 'Dr. Anjali Singh', email: 'anjali.singh@hospital.com', specialization: 'Dermatologist', yearsOfExperience: 10, consultationFee: 600, rating: { average: 4.7, count: 89 } },
  { name: 'Dr. Vikram Patel', email: 'vikram.patel@hospital.com', specialization: 'Pediatrician', yearsOfExperience: 18, consultationFee: 500, rating: { average: 4.9, count: 210 } },
  { name: 'Dr. Sneha Reddy', email: 'sneha.reddy@hospital.com', specialization: 'General Physician', yearsOfExperience: 6, consultationFee: 400, rating: { average: 4.5, count: 145 } },
];

const defaultAvailability = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].map(day => ({
  day,
  startTime: '09:00',
  endTime: '17:00',
  slotDuration: 30,
  isAvailable: true,
  maxAppointments: 10,
}));

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany({}), Doctor.deleteMany({}), Department.deleteMany({})]);
    console.log('🗑️  Cleared existing data');

    // Create departments
    const depts = await Department.insertMany(departments);
    console.log(`✅ Created ${depts.length} departments`);

    // Create admin
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@healthcare.com',
      password: 'Admin@123',
      role: 'admin',
      isActive: true,
    });
    console.log('✅ Created admin user');

    // Create doctors
    for (const doc of sampleDoctors) {
      const user = await User.create({
        name: doc.name,
        email: doc.email,
        password: 'Doctor@123',
        role: 'doctor',
        phone: '+91-9876543210',
        gender: 'male',
      });

      await Doctor.create({
        user: user._id,
        registrationNumber: `MCI-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        specialization: doc.specialization,
        yearsOfExperience: doc.yearsOfExperience,
        consultationFee: doc.consultationFee,
        isVerified: true,
        verifiedAt: new Date(),
        bio: `Experienced ${doc.specialization} with ${doc.yearsOfExperience} years of clinical practice. Committed to patient-centered care.`,
        availability: defaultAvailability,
        rating: doc.rating,
        totalAppointments: doc.rating.count,
        isAcceptingPatients: true,
        languages: ['English', 'Hindi'],
      });
    }
    console.log(`✅ Created ${sampleDoctors.length} doctors`);

    // Create sample patient
    await User.create({
      name: 'Ravi Kumar',
      email: 'patient@healthcare.com',
      password: 'Patient@123',
      role: 'patient',
      phone: '+91-9123456789',
      gender: 'male',
      dateOfBirth: new Date('1990-05-15'),
      bloodGroup: 'O+',
    });
    console.log('✅ Created sample patient');

    console.log('\n🎉 Database seeded successfully!');
    console.log('📧 Admin: admin@healthcare.com / Admin@123');
    console.log('👨‍⚕️ Doctor: arjun.mehta@hospital.com / Doctor@123');
    console.log('🧑 Patient: patient@healthcare.com / Patient@123\n');

  } catch (err) {
    console.error('❌ Seed error:', err.message);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
