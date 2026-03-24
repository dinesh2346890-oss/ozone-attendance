const express = require('express');
const router = express.Router();

// Simple test endpoint - no authentication required
router.get('/ping', (req, res) => {
  res.json({
    message: 'Backend is working!',
    timestamp: new Date().toISOString(),
    method: req.method,
    url: req.url
  });
});

// Test with sample data
router.get('/sample-users', (req, res) => {
  const sampleUsers = [
    {
      _id: '1',
      username: 'john_doe',
      name: 'John Doe',
      email: 'john@example.com',
      department: 'Production',
      status: 'Present',
      salary: 50000,
      employmentType: 'full-time'
    },
    {
      _id: '2',
      username: 'jane_smith',
      name: 'Jane Smith',
      email: 'jane@example.com',
      department: 'HR',
      status: 'Present',
      salary: 45000,
      employmentType: 'full-time'
    },
    {
      _id: '3',
      username: 'bob_wilson',
      name: 'Bob Wilson',
      email: 'bob@example.com',
      department: 'Cutting',
      status: 'Absent',
      salary: 40000,
      employmentType: 'contract'
    }
  ];

  res.json({
    message: 'Sample users data',
    count: sampleUsers.length,
    users: sampleUsers
  });
});

// Test database connection
router.get('/db-test', async (req, res) => {
  try {
    const { getDB } = require('../../config/db');
    const db = getDB();
    
    // Test basic database operation
    const collections = await db.listCollections().toArray();
    
    res.json({
      message: 'Database connection successful',
      collections: collections.map(c => c.name),
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      message: 'Database connection failed',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Test CORS
router.get('/cors-test', (req, res) => {
  res.json({
    message: 'CORS test successful',
    headers: req.headers,
    origin: req.get('Origin'),
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
