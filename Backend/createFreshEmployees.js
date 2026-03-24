const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function createFreshEmployees() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    // Delete existing employee users
    await db.collection('users').deleteMany({ role: 'employee' });
    
    const hashedPassword = await bcrypt.hash('password123', 10);
    
    // Create fresh employee users
    const employees = [
      {
        username: 'John Employee',
        user_id: 'EMP001',
        email: 'john@company.com',
        role: 'employee',
        password: hashedPassword,
        mobile: '9876543210',
        designation: 'Software Developer',
        department: 'Engineering',
        created_at: new Date()
      },
      {
        username: 'Jane Smith',
        user_id: 'EMP002',
        email: 'jane@company.com',
        role: 'employee',
        password: hashedPassword,
        mobile: '9876543211',
        designation: 'HR Specialist',
        department: 'Human Resources',
        created_at: new Date()
      },
      {
        username: 'Mike Johnson',
        user_id: 'EMP003',
        email: 'mike@company.com',
        role: 'employee',
        password: hashedPassword,
        mobile: '9876543212',
        designation: 'Project Manager',
        department: 'Management',
        created_at: new Date()
      }
    ];
    
    const result = await db.collection('users').insertMany(employees);
    
    console.log('✅ Fresh employees created successfully!');
    console.log('\n👤 EMPLOYEE LOGIN CREDENTIALS:');
    console.log('   Username: John Employee');
    console.log('   User ID: EMP001');
    console.log('   Password: password123');
    console.log('   Email: john@company.com');
    console.log('   Role: employee');
    
    console.log('\n👤 EMPLOYEE LOGIN CREDENTIALS:');
    console.log('   Username: Jane Smith');
    console.log('   User ID: EMP002');
    console.log('   Password: password123');
    console.log('   Email: jane@company.com');
    console.log('   Role: employee');
    
    console.log('\n👤 EMPLOYEE LOGIN CREDENTIALS:');
    console.log('   Username: Mike Johnson');
    console.log('   User ID: EMP003');
    console.log('   Password: password123');
    console.log('   Email: mike@company.com');
    console.log('   Role: employee');
    
  } catch (error) {
    console.error('❌ Error creating employees:', error);
  } finally {
    await client.close();
  }
}

createFreshEmployees();
