const { connectToMongoDB, getDB } = require('../../config/db');

const createOvertimeCollection = async () => {
  try {
    // First connect to MongoDB
    await connectToMongoDB();
    const db = getDB();
    console.log('🔗 Connected to MongoDB');

    // Try to access the collection directly (MongoDB creates it on first insert)
    try {
      // Test if we can access the collection
      await db.collection('OvertimeRequests').findOne();
      console.log('✅ OvertimeRequests collection already exists');
      
      // Show existing documents
      const existingDocs = await db.collection('OvertimeRequests').find({}).toArray();
      console.log(`📊 Found ${existingDocs.length} existing overtime requests`);
      
      if (existingDocs.length > 0) {
        console.log('📋 Sample documents:');
        existingDocs.slice(0, 3).forEach((doc, index) => {
          console.log(`  ${index + 1}. ${doc.employeeName} - ${doc.date} - ${doc.status}`);
        });
      }
    } catch (error) {
      // Collection doesn't exist, create it by inserting a sample document
      console.log('🔧 Creating OvertimeRequests collection...');
      
      const sampleRequest = {
        id: 'OT000001',
        employeeId: 'SAMPLE001',
        employeeName: 'Sample Employee',
        department: 'production',
        date: '2025-02-25',
        startTime: '18:00',
        endTime: '22:00',
        hours: 4,
        rate: 420,
        amount: 1680,
        reason: 'Sample overtime request',
        status: 'pending',
        approvedBy: '',
        approvedAt: '',
        submittedAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      await db.collection('OvertimeRequests').insertOne(sampleRequest);
      console.log('✅ OvertimeRequests collection created successfully');
      console.log('📝 Sample document inserted');
      
      // Remove the sample document to start with empty collection
      await db.collection('OvertimeRequests').deleteOne({ id: 'OT000001' });
      console.log('🗑️ Sample document removed - collection is ready for use');
    }

    // Create indexes for better performance
    try {
      await db.collection('OvertimeRequests').createIndex({ employeeId: 1 });
      console.log('🔍 Created index on employeeId');
    } catch (indexError) {
      console.log('⚠️ Index creation failed (may already exist):', indexError.message);
    }

    try {
      await db.collection('OvertimeRequests').createIndex({ date: 1 });
      console.log('🔍 Created index on date');
    } catch (indexError) {
      console.log('⚠️ Index creation failed (may already exist):', indexError.message);
    }

    try {
      await db.collection('OvertimeRequests').createIndex({ status: 1 });
      console.log('🔍 Created index on status');
    } catch (indexError) {
      console.log('⚠️ Index creation failed (may already exist):', indexError.message);
    }

    try {
      await db.collection('OvertimeRequests').createIndex({ submittedAt: -1 });
      console.log('🔍 Created index on submittedAt');
    } catch (indexError) {
      console.log('⚠️ Index creation failed (may already exist):', indexError.message);
    }

    console.log('🎉 Overtime database setup completed successfully!');
    console.log('');
    console.log('📋 Collection ready for use with:');
    console.log('   - Employee submissions: POST /api/overtime');
    console.log('   - Admin view all: GET /api/overtime');
    console.log('   - Employee view: GET /api/overtime?employeeId=EMP001');
    console.log('   - Admin approve/reject: PUT /api/overtime');

  } catch (error) {
    console.error('❌ Error setting up overtime collection:', error);
  } finally {
    process.exit(0);
  }
};

// Run the setup
createOvertimeCollection();
