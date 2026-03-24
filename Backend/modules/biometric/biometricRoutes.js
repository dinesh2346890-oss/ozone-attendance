const express = require('express');
const router = express.Router();
const BiometricController = require('./biometricController');
const authMiddleware = require('../../middlewares/authMiddleware');

// Biometric device routes
router.post('/sync', authMiddleware, BiometricController.syncAttendanceData);
router.get('/devices', authMiddleware, BiometricController.getConnectedDevices);
router.post('/devices/connect', authMiddleware, BiometricController.connectDevice);
router.post('/devices/disconnect', authMiddleware, BiometricController.disconnectDevice);
router.get('/logs', authMiddleware, BiometricController.getAttendanceLogs);
router.get('/logs/:deviceId', authMiddleware, BiometricController.getAttendanceLogs);
router.get('/users', authMiddleware, BiometricController.getDeviceUsers);
router.get('/users/:deviceId', authMiddleware, BiometricController.getDeviceUsers);
router.get('/status', authMiddleware, BiometricController.getDeviceStatus);
router.get('/status/:deviceId', authMiddleware, BiometricController.getDeviceStatus);
router.post('/test-connection', authMiddleware, BiometricController.testConnection);

module.exports = router;
