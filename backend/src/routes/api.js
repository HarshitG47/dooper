const express = require('express');
const router = express.Router();
const apiController = require('../controllers/apiController');

// Auth
router.post('/auth/mock-login', apiController.mockLogin);

// Admin
router.post('/admin/register', apiController.registerEntity);

// Hospital
router.get('/hospital/:id/dashboard', apiController.getHospitalDashboard);

// DRA
router.get('/dra/:id/history', apiController.getDRAHistory);

// Doctor
router.get('/doctor/:id/schedule', apiController.getDoctorSchedule);

module.exports = router;
