const { MongoClient } = require('mongodb');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function checkEmployeePasswords() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    const employees = await db.collection('users').find({ role: 'employee' }).toArray();
    
    console.log('🔍 Checking employee passwords:');
    
    for (const emp of employees) {
      console.log(`\n👤 Employee: ${emp.username}`);
      console.log(`   User ID: ${emp.user_id}`);
      console.log(`   Email: ${emp.email}`);
      console.log(`   Password hash: ${emp.password}`);
      console.log(`   Password length: ${emp.password ? emp.password.length : 'null'}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

checkEmployeePasswords();
