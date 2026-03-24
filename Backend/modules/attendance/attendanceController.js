const { getDB } = require('../../config/db');

const attendanceController = async (req, res) => {
  try {
    const db = getDB();
    const { method } = req;
    const { period, date, month, year, department } = req.query;
    
    console.log(`[📥 Attendance API] ${method} ${req.url}`, req.query);

    switch (method) {
      case 'GET':
        // Get attendance records based on period and filters
        let query = {};
        
        if (period === 'daily' && date) {
          query.date = date;
        } else if (period === 'monthly' && month) {
          query.date = { $regex: `^${month}` };
        } else if (period === 'yearly' && year) {
          query.date = { $regex: `^${year}` };
        }
        
        console.log(`[🔍 Attendance API] Query:`, query);

        // Get attendance records from existing Attendance collection
        const records = await db.collection("Attendance").find(query).sort({ date: -1 }).toArray();
        
        // Get user data to enrich attendance records (using users collection instead of employees)
        const users = await db.collection("users").find({}).project({ password: 0 }).toArray();
        const userMap = users.reduce((map, user) => {
          // Use multiple possible ID fields for matching
          if (user.user_id) map[user.user_id] = user;
          if (user.id) map[user.id] = user;
          if (user._id) map[user._id.toString()] = user;
          return map;
        }, {});

        // Transform attendance records to match our table structure
        const transformedRecords = records.map(record => {
          // Try multiple ID fields to find matching user
          const user = userMap[record.user_id] || userMap[record.id] || userMap[record.user_id?.toString()] || userMap[record.id?.toString()];
          
          // Calculate working hours if checkInTime and checkOutTime exist
          let totalWorkingHours = '0.00';
          let inTime = '';
          let outTime = '';
          
          if (record.checkInTime && record.checkOutTime) {
            inTime = record.checkInTime;
            outTime = record.checkOutTime;
            
            // Parse time strings and calculate hours
            const [inHour, inMin] = record.checkInTime.split(':').map(Number);
            const [outHour, outMin] = record.checkOutTime.split(':').map(Number);
            const inMinutes = inHour * 60 + inMin;
            const outMinutes = outHour * 60 + outMin;
            const totalMinutes = outMinutes - inMinutes;
            totalWorkingHours = (totalMinutes / 60).toFixed(2);
          }

          return {
            employeeId: record.user_id || record.id || '',
            employeeName: user?.username || record.username || 'Unknown',
            department: user?.department || record.department || 'Unknown',
            date: record.date,
            inTime: inTime,
            outTime: outTime,
            totalWorkingHours: totalWorkingHours,
            otInTime: '', // OT data would need to be added to attendance schema
            otOutTime: '',
            totalOTTime: '0.00',
            status: record.status || 'present',
            checkInTime: record.checkInTime,
            checkOutTime: record.checkOutTime,
            createdAt: record.createdAt || new Date().toISOString(),
            updatedAt: record.updatedAt || new Date().toISOString(),
            // Include user details for better mapping
            userId: user?._id?.toString() || user?.user_id || user?.id || '',
            username: user?.username || '',
            email: user?.email || '',
            mobile: user?.mobile || ''
          };
        });

        // Filter by department if specified
        let filteredRecords = transformedRecords;
        if (department && department !== 'all') {
          filteredRecords = transformedRecords.filter(record => 
            record.department.toLowerCase() === department.toLowerCase()
          );
        }

        console.log(`[📤 Attendance API] Found ${filteredRecords.length} records`);
        res.status(200).json({ success: true, records: filteredRecords });
        break;

      case 'POST':
        // Save attendance records
        const { records: attendanceRecords } = req.body;
        
        if (!attendanceRecords || !Array.isArray(attendanceRecords)) {
          return res.status(400).json({ message: "Invalid attendance records data" });
        }

        console.log(`[💾 Attendance API] Saving ${attendanceRecords.length} records`);

        const results = [];
        for (const record of attendanceRecords) {
          // Transform to existing attendance schema
          const attendanceRecord = {
            user_id: record.employeeId,
            name: record.employeeName,
            department: record.department,
            date: record.date,
            checkInTime: record.inTime,
            checkOutTime: record.outTime,
            status: record.inTime && record.outTime ? 'present' : 'absent',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          
          // Upsert record
          const result = await db.collection("Attendance").updateOne(
            { 
              user_id: attendanceRecord.user_id, 
              date: attendanceRecord.date 
            },
            { $set: attendanceRecord },
            { upsert: true }
          );
          
          results.push(result);
        }

        console.log(`[✅ Attendance API] Saved ${results.length} records`);
        res.status(200).json({ 
          success: true, 
          message: "Attendance records saved successfully",
          results 
        });
        break;

      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).json({ message: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error("[❌ Attendance API] Error:", error);
    res.status(500).json({ message: "Server error while processing attendance request." });
  }
};

module.exports = attendanceController;
