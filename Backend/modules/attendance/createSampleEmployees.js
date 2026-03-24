const { connectToMongoDB, getDB } = require('../../config/db');

const createSampleEmployees = async () => {
  try {
    await connectToMongoDB();
    const db = getDB();
    console.log('🔗 Connected to MongoDB');

    // Sample employees data
    const sampleEmployees = [
      {
        user_id: 'EMP001',
        name: 'John Doe',
        email: 'john@example.com',
        mobile: '9876543210',
        department: 'production',
        designation: 'Software Developer',
        role: 'employee',
        employmentType: 'Full-time',
        attendanceType: 'Daily',
        joiningDate: '2024-01-15',
        address: '123 Office Street',
        bankAccount: '1234567890123456',
        IFSC: 'BANK0001234',
        emergencyContact: '9876543211',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        user_id: 'EMP002',
        name: 'Jane Smith',
        email: 'jane@example.com',
        mobile: '9876543211',
        department: 'cutting',
        designation: 'Team Lead',
        role: 'employee',
        employmentType: 'Full-time',
        attendanceType: 'Daily',
        joiningDate: '2024-01-20',
        address: '456 Office Avenue',
        bankAccount: '9876543210987654',
        IFSC: 'BANK0005678',
        emergencyContact: '9876543212',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        user_id: 'EMP003',
        name: 'Mike Johnson',
        email: 'mike@example.com',
        mobile: '9876543212',
        department: 'checking',
        designation: 'Quality Analyst',
        role: 'employee',
        employmentType: 'Full-time',
        attendanceType: 'Daily',
        joiningDate: '2024-02-01',
        address: '789 Office Boulevard',
        bankAccount: '1111222233334444',
        IFSC: 'BANK0009012',
        emergencyContact: '9876543213',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        user_id: 'EMP004',
        name: 'Sarah Wilson',
        email: 'sarah@example.com',
        mobile: '9876543213',
        department: 'packing',
        designation: 'Production Manager',
        role: 'manager',
        employmentType: 'Full-time',
        attendanceType: 'Daily',
        joiningDate: '2024-01-10',
        address: '321 Office Lane',
        bankAccount: '5555666677778888',
        IFSC: 'BANK0003456',
        emergencyContact: '9876543214',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        user_id: 'EMP005',
        name: 'Tom Brown',
        email: 'tom@example.com',
        mobile: '9876543214',
        department: 'trimmer',
        designation: 'Machine Operator',
        role: 'employee',
        employmentType: 'Part-time',
        attendanceType: 'Daily',
        joiningDate: '2024-02-15',
        address: '654 Office Road',
        bankAccount: '9999000011112222',
        IFSC: 'BANK0007890',
        emergencyContact: '9876543215',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    console.log(`💾 Inserting ${sampleEmployees.length} sample employees`);

    // Clear existing employees
    await db.collection('employees').deleteMany({});
    
    // Insert new employees
    const result = await db.collection('employees').insertMany(sampleEmployees);
    
    console.log(`✅ Successfully inserted ${result.insertedCount} sample employees`);
    
    // Show sample
    console.log('\n📊 Sample employees:');
    sampleEmployees.forEach((emp, index) => {
      console.log(`${index + 1}. ${emp.name} (${emp.user_id}) - ${emp.department} - ${emp.designation}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating sample employees:', error);
    process.exit(1);
  }
};

createSampleEmployees();
