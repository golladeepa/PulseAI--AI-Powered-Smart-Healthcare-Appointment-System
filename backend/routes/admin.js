const express = require('express');
const router = express.Router();
const { getAnalytics, getUsers, toggleBlockUser, verifyDoctor, getPendingDoctors, createDepartment, getDepartments } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin')); // All admin routes are protected

router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.put('/users/:id/toggle-block', toggleBlockUser);
router.get('/doctors/pending', getPendingDoctors);
router.put('/doctors/:id/verify', verifyDoctor);
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);

module.exports = router;
