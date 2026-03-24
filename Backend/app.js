const express = require('express');
// Trigger restart for new routes (Plan C)
const cors = require('cors');
const cookieParser = require('cookie-parser');

const authRoutes = require('./modules/auth/authRoutes');
const userRoutes = require('./modules/user/userRoutes');
const attendanceRoutes = require("./modules/attendanceCopy/attendance.routes");
const attendanceTimingRoutes = require("./modules/attendance/attendanceRoutes");
const payrollroutes = require('./modules/payroll/payrollroutes');
const calendar = require('./modules/calendar/holidayRoutes');
const mailroutes = require('./modules/mail/mailroutes');
const cloudinaryroutes = require('./modules/cloudinary/cloudinaryroutes');
const leaveRoutes = require('./modules/leave/leaveRoutes');
const salaryStructureRoutes = require('./modules/salaryStructure/salaryStructureRoutes');
const overtimeRoutes = require('./modules/overtime/overtimeRoutes');
const biometricRoutes = require('./modules/biometric/biometricRoutes');
const testRoutes = require('./modules/test/testRoutes');
const app = express();

// ✅ Configure CORS for React frontend
app.use(cors());

//  Body parser & cookies
app.use(express.json());
app.use(cookieParser());

// ✅ Request logger (good for debugging)
app.use((req, res, next) => {
  console.log(`[📥 ${new Date().toLocaleString()}] ${req.method} ${req.url}`);
  next();
});

// ✅ Mount API routes
// Test routes (no authentication required)
app.use('/test', testRoutes);

// API routes (may require authentication)
app.use('/api', leaveRoutes);
app.use('/api', authRoutes);
app.use('/api', userRoutes);
app.use('/api', attendanceRoutes);
app.use('/api', attendanceTimingRoutes);
app.use('/api', payrollroutes);
app.use('/api', calendar);
app.use('/api', mailroutes);
app.use('/api', cloudinaryroutes);
app.use('/api', salaryStructureRoutes);
app.use('/api', overtimeRoutes);
app.use('/api', biometricRoutes);

// Mount OvertimeRequests directly
app.use('/api/OvertimeRequests', overtimeRoutes);

// Root route and API status
app.get('/', (req, res) => {
  res.json({
    message: 'HRMS Backend API Server',
    status: 'running',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      attendance: '/api/attendance',
      payroll: '/api/payroll',
      biometric: '/api/biometric'
    },
    timestamp: new Date().toISOString()
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

module.exports = app;
