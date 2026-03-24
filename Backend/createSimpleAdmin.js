const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function createSimpleAdmin() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    // Delete existing admin and create new simple one
    await db.collection('users').deleteOne({ user_id: 'ADMIN001' });
    
    const hashedPassword = await bcrypt.hash('admin123', 10);
    
    const adminResult = await db.collection('users').insertOne({
      username: 'admin',
      user_id: 'ADMIN001',
      email: 'admin@hr.com',
      role: 'admin',
      password: hashedPassword,
      mobile: '1234567890',
      designation: 'System Administrator',
      created_at: new Date()
    });
    
    console.log('✅ Simple admin created successfully!');
    console.log('\n🔐 ADMIN LOGIN:');
    console.log('   Username: admin');
    console.log('   User ID: ADMIN001');
    console.log('   Password: admin123');
    console.log('   Email: admin@hr.com');
    
  } catch (error) {
    console.error('❌ Error creating admin:', error);
  } finally {
    await client.close();
  }
}

createSimpleAdmin();
