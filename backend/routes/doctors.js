const express = require('express');
const router = express.Router();
const { getDoctors, getDoctor, updateDoctorProfile, setAvailability, getAvailableSlots, getDoctorDashboard } = require('../controllers/doctorController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', getDoctors);
router.get('/dashboard', protect, authorize('doctor'), getDoctorDashboard);
router.get('/:id', getDoctor);
router.get('/:id/slots', getAvailableSlots);
router.put('/profile', protect, authorize('doctor'), updateDoctorProfile);
router.post('/availability', protect, authorize('doctor'), setAvailability);

module.exports = router;
