const { connectToMongoDB, getDB } = require('../../config/db');

const generateSampleAttendanceData = async () => {
  try {
    await connectToMongoDB();
    const db = getDB();
    console.log('🔗 Connected to MongoDB');

    // Get employees
    const employees = await db.collection('employees').find({}).toArray();
    console.log(`📊 Found ${employees.length} employees`);

    if (employees.length === 0) {
      console.log('❌ No employees found. Please add employees first.');
      process.exit(0);
    }

    // Generate sample attendance data for the last 7 days
    const today = new Date();
    const sampleRecords = [];

    for (let dayOffset = 6; dayOffset >= 0; dayOffset--) {
      const date = new Date(today);
      date.setDate(date.getDate() - dayOffset);
      const dateStr = date.toISOString().split('T')[0];

      employees.forEach((employee, index) => {
        // Random attendance data
        const hasAttendance = Math.random() > 0.2; // 80% attendance rate
        
        if (hasAttendance) {
          const checkInTime = `${8 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
          const checkOutTime = `${17 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`;
          
          sampleRecords.push({
            user_id: employee.user_id,
            name: employee.name,
            department: employee.department || 'Unknown',
            date: dateStr,
            checkInTime,
            checkOutTime,
            status: 'present',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          });
        }
      });
    }

    // Insert sample data into existing Attendance collection
    console.log(`💾 Inserting ${sampleRecords.length} sample attendance records`);
    
    // Clear existing data for the date range
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 6);
    const startDateStr = startDate.toISOString().split('T')[0];
    
    await db.collection('Attendance').deleteMany({
      date: { $gte: startDateStr, $lte: today.toISOString().split('T')[0] }
    });
    
    // Insert new data
    const result = await db.collection('Attendance').insertMany(sampleRecords);
    
    console.log(`✅ Successfully inserted ${result.insertedCount} sample attendance records`);
    console.log(`📅 Generated data for the last 7 days`);
    
    // Show sample
    console.log('\n📊 Sample records:');
    sampleRecords.slice(0, 3).forEach((record, index) => {
      console.log(`${index + 1}. ${record.name} - ${record.date} - In: ${record.checkInTime}, Out: ${record.checkOutTime}`);
    });

    process.exit(0);
  } catch (error) {
    console.error('❌ Error generating sample data:', error);
    process.exit(1);
  }
};

generateSampleAttendanceData();
