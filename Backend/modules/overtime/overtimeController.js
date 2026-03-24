const { getDB } = require('../../config/db');

const overtimeController = async (req, res) => {
  try {
    // Ensure database connection
    if (!getDB()) {
      console.log('[🔧 Overtime API] Connecting to MongoDB...');
      await connectToMongoDB();
    }
    const db = getDB();
    const { method } = req;
    
    console.log(`[📥 Overtime API] ${method} ${req.url}`, req.body || req.query);

    switch (method) {
      case 'GET':
        // Get all overtime requests (for admin) or employee requests (for employee)
        const { employeeId: queryEmployeeId } = req.query;
        
        if (queryEmployeeId) {
          // Get specific employee's requests
          console.log(`[🔍 Overtime API] Fetching requests for employee: ${queryEmployeeId}`);
          try {
            const requests = await db.collection('OvertimeRequests').find({ employeeId: queryEmployeeId }).sort({ submittedAt: -1 }).toArray();
            console.log(`[📤 Overtime API] Found ${requests.length} requests for employee ${queryEmployeeId}`);
            console.log(`[📤 Overtime API] Employee requests:`, requests);
            res.status(200).json({ success: true, requests });
          } catch (dbError) {
            console.error(`[❌ Overtime API] Database fetch error for employee:`, dbError);
            res.status(500).json({ message: "Database error while fetching requests." });
          }
        } else {
          // Get all requests for admin
          console.log(`[🔍 Overtime API] Fetching all requests for admin`);
          try {
            const requests = await db.collection('OvertimeRequests').find({}).sort({ submittedAt: -1 }).toArray();
            console.log(`[📤 Overtime API] Found ${requests.length} total requests`);
            console.log(`[📤 Overtime API] All requests:`, requests);
            res.status(200).json({ success: true, requests });
          } catch (dbError) {
            console.error(`[❌ Overtime API] Database fetch error for admin:`, dbError);
            res.status(500).json({ message: "Database error while fetching requests." });
          }
        }
        break;

      case 'POST':
        // Submit new overtime request
        const {
          employeeId,
          employeeName,
          department,
          date,
          startTime,
          endTime,
          hours,
          rate,
          amount,
          reason
        } = req.body;

        console.log(`[📥 Overtime API] Submit request:`, { employeeId, employeeName, department, date, startTime, endTime, hours, rate, amount, reason });

        // Validation
        if (!employeeId || !employeeName || !date || !startTime || !endTime || !reason) {
          console.log(`[❌ Overtime API] Missing required fields`);
          return res.status(400).json({ message: "Missing required fields." });
        }

        console.log(`[✅ Overtime API] Validation passed`);

        // Check for duplicate requests
        console.log(`[🔍 Overtime API] Checking for duplicate requests`);
        const existing = await db.collection('OvertimeRequests').findOne({
          employeeId,
          date,
          startTime,
          endTime
        });

        if (existing) {
          console.log(`[❌ Overtime API] Duplicate request found`);
          return res.status(409).json({ message: "Overtime request already exists for this time slot." });
        }

        console.log(`[✅ Overtime API] No duplicate found`);

        // Create new request
        const newRequest = {
          id: 'OT' + String(Date.now()).slice(-6),
          employeeId,
          employeeName,
          department,
          date,
          startTime,
          endTime,
          hours: parseFloat(hours),
          rate: parseFloat(rate),
          amount: parseFloat(amount),
          reason,
          status: 'pending',
          approvedBy: '',
          approvedAt: '',
          submittedAt: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };

        console.log(`[💾 Overtime API] Inserting new request:`, newRequest);
        console.log(`[💾 Overtime API] Database connection:`, db ? 'Connected' : 'Not connected');
        
        try {
          const result = await db.collection('OvertimeRequests').insertOne(newRequest);
          console.log(`[✅ Overtime API] Database insert result:`, result);
          console.log(`[✅ Overtime API] Request submitted successfully:`, newRequest);
          
          res.status(201).json({
            success: true,
            message: "Overtime request submitted successfully",
            request: newRequest
          });
        } catch (dbError) {
          console.error(`[❌ Overtime API] Database insert error:`, dbError);
          res.status(500).json({ message: "Database error while saving request." });
        }
        break;

      case 'PUT':
        // Update overtime request (approve/reject)
        const { requestId, status, approvedBy, rejectionReason } = req.body;

        console.log(`[📥 Overtime API] Update request:`, { requestId, status, approvedBy, rejectionReason });

        if (!requestId || !status || !approvedBy) {
          console.log(`[❌ Overtime API] Missing required fields for update`);
          return res.status(400).json({ message: "Missing required fields for update." });
        }

        const updateData = {
          status,
          approvedBy,
          approvedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        if (status === 'rejected' && rejectionReason) {
          updateData.rejectionReason = rejectionReason;
        }

        console.log(`[💾 Overtime API] Updating request with ID: ${requestId}`);
        console.log(`[💾 Overtime API] Update data:`, updateData);
        console.log(`[💾 Overtime API] Database connection:`, db ? 'Connected' : 'Not connected');

        try {
          const updateResult = await db.collection('OvertimeRequests').updateOne(
            { id: requestId },
            { $set: updateData }
          );

          console.log(`[✅ Overtime API] Update result:`, updateResult);

          if (updateResult.matchedCount === 0) {
            console.log(`[❌ Overtime API] Request not found: ${requestId}`);
            return res.status(404).json({ message: "Overtime request not found." });
          }

          console.log(`[✅ Overtime API] Request ${status} successfully`);
          res.status(200).json({
            success: true,
            message: `Overtime request ${status} successfully`,
            updateData
          });
        } catch (dbError) {
          console.error(`[❌ Overtime API] Database update error:`, dbError);
          console.error(`[❌ Overtime API] Database update error stack:`, dbError.stack);
          res.status(500).json({ message: "Database error while updating request." });
        }
        break;

      default:
        console.log(`[❌ Overtime API] Method not allowed: ${method}`);
        res.setHeader('Allow', ['GET', 'POST', 'PUT']);
        res.status(405).json({ message: `Method ${method} not allowed` });
    }
  } catch (error) {
    console.error("[❌ Overtime API] Error:", error);
    console.error("[❌ Overtime API] Error Stack:", error.stack);
    res.status(500).json({ message: "Server error while processing overtime request." });
  }
};

module.exports = overtimeController;
