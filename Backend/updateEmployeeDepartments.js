const { MongoClient } = require('mongodb');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function updateEmployeeDepartments() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    console.log('🔄 Updating employee departments...');
    
    // Get all employees
    const employees = await db.collection('users').find({}).toArray();
    console.log(`📊 Found ${employees.length} employees to update`);
    
    // Department mapping based on role/designation
    const departmentMappings = {
      // Admin roles
      'admin': 'admin',
      'hr': 'admin',
      'manager': 'admin',
      'supervisor': 'admin',
      
      // Production roles
      'production': 'production',
      'operator': 'production',
      'machine operator': 'production',
      'production worker': 'production',
      'manufacturing': 'production',
      
      // Cutting roles
      'cutting': 'cutting',
      'cutter': 'cutting',
      'fabric cutter': 'cutting',
      'textile cutter': 'cutting',
      
      // Checker roles
      'checker': 'checker',
      'quality checker': 'checker',
      'quality control': 'checker',
      'inspector': 'checker',
      'qa': 'checker',
      
      // Trimmer roles
      'trimmer': 'trimmer',
      'finishing': 'trimmer',
      'trimming': 'trimmer',
      
      // Packing roles
      'packing': 'packing',
      'packer': 'packing',
      'packaging': 'packing',
      'warehouse': 'packing',
      
      // Ironing roles
      'ironing': 'ironing',
      'ironer': 'ironing',
      'pressing': 'ironing',
      'finishing': 'ironing',
      
      // House keeping roles
      'housekeeping': 'housekeeping',
      'cleaner': 'housekeeping',
      'maintenance': 'housekeeping',
      'janitor': 'housekeeping'
    };
    
    let updatedCount = 0;
    
    for (const employee of employees) {
      let department = employee.department;
      
      // If no department, try to infer from role or designation
      if (!department) {
        const role = employee.role?.toLowerCase() || '';
        const designation = employee.designation?.toLowerCase() || '';
        
        // Check role mappings
        for (const [key, value] of Object.entries(departmentMappings)) {
          if (role.includes(key) || designation.includes(key)) {
            department = value;
            break;
          }
        }
        
        // Default to production if no match found
        if (!department && employee.role === 'employee') {
          department = 'production';
        }
      }
      
      // Update employee with department
      if (department && department !== employee.department) {
        await db.collection('users').updateOne(
          { _id: employee._id },
          { $set: { department } }
        );
        console.log(`✅ Updated ${employee.username} -> Department: ${department}`);
        updatedCount++;
      }
    }
    
    console.log(`\n🎉 Successfully updated ${updatedCount} employees with departments!`);
    
    // Show department statistics
    const departmentStats = await db.collection('users').aggregate([
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    
    console.log('\n📊 Department Statistics:');
    departmentStats.forEach(stat => {
      console.log(`   ${stat._id || 'Unknown'}: ${stat.count} employees`);
    });
    
  } catch (error) {
    console.error('❌ Error updating employee departments:', error);
  } finally {
    await client.close();
  }
}

updateEmployeeDepartments();
