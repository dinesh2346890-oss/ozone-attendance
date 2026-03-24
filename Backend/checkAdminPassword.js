const { MongoClient } = require('mongodb');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function checkAdminPassword() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    const admin = await db.collection('users').findOne({ user_id: 'ADMIN001' });
    
    if (admin) {
      console.log('🔍 Admin user found:');
      console.log('   Username:', admin.username);
      console.log('   User ID:', admin.user_id);
      console.log('   Email:', admin.email);
      console.log('   Role:', admin.role);
      console.log('   Password hash:', admin.password);
      console.log('   Password type:', typeof admin.password);
      console.log('   Password length:', admin.password ? admin.password.length : 'null');
    } else {
      console.log('❌ Admin user not found');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

checkAdminPassword();
