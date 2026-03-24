const BiometricService = require('./biometricBackendService');

class BiometricController {
  // Sync attendance data from biometric device
  static async syncAttendanceData(req, res) {
    try {
      const { deviceIP, attendanceData, syncTime } = req.body;
      
      console.log('🔄 Syncing biometric attendance data...');
      console.log('Device IP:', deviceIP);
      console.log('Records count:', attendanceData?.length || 0);
      console.log('Sync time:', syncTime);

      if (!attendanceData || !Array.isArray(attendanceData)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid attendance data format'
        });
      }

      // Process each attendance record
      const processedRecords = [];
      const errors = [];

      for (const record of attendanceData) {
        try {
          // Validate required fields
          if (!record.employeeId || !record.checkIn) {
            throw new Error('Missing required fields: employeeId and checkIn');
          }

          // Find corresponding user in database
          const User = require('../../models/User');
          const user = await User.findOne({
            $or: [
              { _id: record.employeeId },
              { user_id: record.employeeId },
              { employeeId: record.employeeId },
              { username: record.employeeName }
            ]
          });

          if (!user) {
            errors.push({
              record,
              error: `User not found for ID: ${record.employeeId}`
            });
            continue;
          }

          // Create attendance record
          const Attendance = require('../../models/Attendance');
          const attendanceRecord = {
            user_id: user._id,
            username: user.username,
            name: user.name || user.username,
            department: user.department || record.department || 'Unknown',
            date: record.date || new Date().toISOString().split('T')[0],
            checkIn: record.checkIn,
            checkOut: record.checkOut || null,
            workingHours: record.workingHours || BiometricService.calculateWorkingHours(record.checkIn, record.checkOut),
            status: record.checkOut ? 'completed' : 'checked-in',
            deviceIP: deviceIP,
            recordType: record.recordType || 'biometric',
            verified: record.verified || true,
            syncTime: syncTime || new Date().toISOString()
          };

          // Check if record already exists
          const existingRecord = await Attendance.findOne({
            user_id: user._id,
            date: attendanceRecord.date,
            deviceIP: deviceIP
          });

          if (existingRecord) {
            // Update existing record
            await Attendance.findByIdAndUpdate(existingRecord._id, attendanceRecord);
            console.log(`Updated attendance record for user: ${user.username}`);
          } else {
            // Create new record
            await Attendance.create(attendanceRecord);
            console.log(`Created attendance record for user: ${user.username}`);
          }

          processedRecords.push({
            employeeId: record.employeeId,
            employeeName: record.employeeName,
            status: 'success',
            recordId: user._id
          });

        } catch (error) {
          console.error(`Error processing record for employee ${record.employeeId}:`, error);
          errors.push({
            record,
            error: error.message
          });
        }
      }

      const response = {
        success: true,
        message: `Successfully processed ${processedRecords.length} out of ${attendanceData.length} records`,
        data: {
          processedRecords,
          errors,
          summary: {
            total: attendanceData.length,
            successful: processedRecords.length,
            failed: errors.length,
            syncTime: syncTime || new Date().toISOString()
          }
        }
      };

      console.log('✅ Biometric sync completed:', response.data.summary);
      res.json(response);

    } catch (error) {
      console.error('❌ Biometric sync error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error during biometric sync',
        error: error.message
      });
    }
  }

  // Get list of connected biometric devices
  static async getConnectedDevices(req, res) {
    try {
      const devices = await BiometricService.getConnectedDevices();
      res.json({
        success: true,
        data: devices
      });
    } catch (error) {
      console.error('❌ Error getting connected devices:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get connected devices',
        error: error.message
      });
    }
  }

  // Connect to a biometric device
  static async connectDevice(req, res) {
    try {
      const { deviceIP, username, password } = req.body;
      
      if (!deviceIP || !username || !password) {
        return res.status(400).json({
          success: false,
          message: 'Device IP, username, and password are required'
        });
      }

      const result = await BiometricService.connectToDevice(deviceIP, username, password);
      
      if (result.success) {
        res.json({
          success: true,
          message: 'Device connected successfully',
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      console.error('❌ Error connecting to device:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to connect to device',
        error: error.message
      });
    }
  }

  // Disconnect from a biometric device
  static async disconnectDevice(req, res) {
    try {
      const { deviceIP } = req.body;
      
      if (!deviceIP) {
        return res.status(400).json({
          success: false,
          message: 'Device IP is required'
        });
      }

      const result = await BiometricService.disconnectFromDevice(deviceIP);
      
      res.json({
        success: true,
        message: 'Device disconnected successfully',
        data: result
      });
    } catch (error) {
      console.error('❌ Error disconnecting from device:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to disconnect from device',
        error: error.message
      });
    }
  }

  // Get attendance logs from device
  static async getAttendanceLogs(req, res) {
    try {
      const { deviceId } = req.params;
      const { startDate, endDate } = req.query;
      
      const result = await BiometricService.getAttendanceLogs(deviceId || null, startDate, endDate);
      
      if (result.success) {
        res.json({
          success: true,
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      console.error('❌ Error getting attendance logs:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get attendance logs',
        error: error.message
      });
    }
  }

  // Get users from device
  static async getDeviceUsers(req, res) {
    try {
      const { deviceId } = req.params;
      
      const result = await BiometricService.getDeviceUsers(deviceId || null);
      
      if (result.success) {
        res.json({
          success: true,
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      console.error('❌ Error getting device users:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get device users',
        error: error.message
      });
    }
  }

  // Get device status
  static async getDeviceStatus(req, res) {
    try {
      const { deviceId } = req.params;
      
      const result = await BiometricService.getDeviceStatus(deviceId || null);
      
      if (result.success) {
        res.json({
          success: true,
          data: result.data
        });
      } else {
        res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }
    } catch (error) {
      console.error('❌ Error getting device status:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get device status',
        error: error.message
      });
    }
  }

  // Test connection to device
  static async testConnection(req, res) {
    try {
      const { deviceIP, username, password } = req.body;
      
      if (!deviceIP) {
        return res.status(400).json({
          success: false,
          message: 'Device IP is required'
        });
      }

      const result = await BiometricService.testConnection(deviceIP, username, password);
      
      res.json({
        success: result.success,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      console.error('❌ Error testing connection:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to test connection',
        error: error.message
      });
    }
  }
}

module.exports = BiometricController;
