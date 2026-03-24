const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function createTestUser() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    // Check if users already exist
    const existingUsers = await db.collection('users').find({
      $or: [
        { email: 'admin@example.com' }, 
        { user_id: 'ADMIN001' },
        { email: 'employee@example.com' }, 
        { user_id: 'EMP001' }
      ]
    }).toArray();
    
    if (existingUsers.length > 0) {
      console.log('✅ Test users already exist:');
      existingUsers.forEach(user => {
        console.log(`   - ${user.username} (${user.role})`);
      });
      return;
    }
    
    // Create test user with a simple password
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create admin user
    const adminResult = await db.collection('users').insertOne({
      username: 'Test Admin',
      user_id: 'ADMIN001',
      email: 'admin@example.com',
      role: 'admin',
      password: hashedPassword,
      mobile: '1234567890',
      designation: 'System Administrator',
      created_at: new Date()
    });
    
    // Create employee user
    const employeeResult = await db.collection('users').insertOne({
      username: 'John Employee',
      user_id: 'EMP001',
      email: 'employee@example.com',
      role: 'employee',
      password: hashedPassword,
      mobile: '9876543210',
      designation: 'Software Developer',
      department: 'Engineering',
      created_at: new Date()
    });
    
    console.log('✅ Test users created successfully!');
    console.log('\n� ADMIN LOGIN:');
    console.log('   Username: Test Admin');
    console.log('   User ID: ADMIN001');
    console.log('   Password: password123');
    console.log('   Email: admin@example.com');
    console.log('   Role: admin');
    
    console.log('\n👤 EMPLOYEE LOGIN:');
    console.log('   Username: John Employee');
    console.log('   User ID: EMP001');
    console.log('   Password: password123');
    console.log('   Email: employee@example.com');
    console.log('   Role: employee');
    
  } catch (error) {
    console.error('❌ Error creating test user:', error);
  } finally {
    await client.close();
  }
}

createTestUser();
