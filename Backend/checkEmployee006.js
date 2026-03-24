const { MongoClient } = require('mongodb');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function checkEmployee006() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    const employee = await db.collection('users').findOne({ user_id: 'EMP006' });
    
    if (employee) {
      console.log('✅ Employee EMP006 found:');
      console.log('   Username:', employee.username);
      console.log('   Email:', employee.email);
      console.log('   Designation:', employee.designation);
      console.log('   Mobile:', employee.mobile);
      console.log('   Role:', employee.role);
      console.log('   Wage:', employee.wage);
      console.log('   Address:', employee.address);
      console.log('   Bank Account:', employee.bankAccount);
      console.log('   IFSC:', employee.IFSC);
    } else {
      console.log('❌ Employee EMP006 not found in database');
      
      // Check all employees
      const allEmployees = await db.collection('users').find({}).toArray();
      console.log('\n📋 All employees in database:');
      allEmployees.forEach(emp => {
        console.log(`   ${emp.user_id}: ${emp.username} (${emp.email})`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

checkEmployee006();
