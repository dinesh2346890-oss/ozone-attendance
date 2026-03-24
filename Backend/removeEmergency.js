const { connectToMongoDB, getDB } = require('./config/db');

async function removeEmergency() {
  try {
    await connectToMongoDB();
    const db = getDB();
    console.log('🔗 Connected to MongoDB');
    
    // Find emergency employee
    const emergency = await db.collection('employees').findOne({
      $or: [
        { name: /emergency/i },
        { username: /emergency/i },
        { role: /emergency/i },
        { user_id: /emergency/i }
      ]
    });
    
    console.log('🔍 Emergency employee found:', emergency);
    
    if (emergency) {
      // Remove emergency employee
      const result = await db.collection('employees').deleteOne({ _id: emergency._id });
      console.log('✅ Emergency employee removed:', result.deletedCount, 'documents deleted');
      
      // Also remove from users collection if exists
      const userResult = await db.collection('users').deleteOne({
        $or: [
          { name: /emergency/i },
          { username: /emergency/i },
          { role: /emergency/i }
        ]
      });
      console.log('✅ Emergency user removed from users:', userResult.deletedCount, 'documents deleted');
      
      // Remove any overtime requests for emergency employee
      const overtimeResult = await db.collection('OvertimeRequests').deleteMany({
        $or: [
          { employeeName: /emergency/i },
          { employeeId: /emergency/i }
        ]
      });
      console.log('✅ Emergency overtime requests removed:', overtimeResult.deletedCount, 'documents deleted');
      
    } else {
      console.log('ℹ️ No emergency employee found');
    }
    
    console.log('🎉 Emergency removal process completed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

removeEmergency();
