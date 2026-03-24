const axios = require('axios');
const qs = require('querystring');

class BiometricBackendService {
  constructor() {
    this.connectedDevices = new Map(); // Store connected device sessions
    this.defaultTimeout = 10000; // 10 seconds timeout
  }

  // Test connection to biometric device
  static async testConnection(deviceIP, username = 'admin', password = '12345678') {
    try {
      console.log(`🔌 Testing connection to biometric device: ${deviceIP}`);
      
      // Test basic connectivity
      const pingResponse = await axios.get(`http://${deviceIP}`, {
        timeout: 5000,
        validateStatus: (status) => status < 500
      });

      if (pingResponse.status >= 200 && pingResponse.status < 400) {
        console.log('✅ Device is reachable');
        
        // Test authentication if credentials provided
        if (username && password) {
          const authResult = await this.authenticateDevice(deviceIP, username, password);
          return authResult;
        }
        
        return {
          success: true,
          message: 'Device is reachable',
          data: {
            deviceIP,
            status: 'reachable',
            responseTime: pingResponse.headers['response-time'] || 'unknown'
          }
        };
      } else {
        throw new Error(`Device responded with status: ${pingResponse.status}`);
      }
    } catch (error) {
      console.error(`❌ Failed to connect to device ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Device not reachable. Check network connection and device IP.',
        error: error.message,
        data: {
          deviceIP,
          errorType: error.code || 'connection_error'
        }
      };
    }
  }

  // Authenticate with biometric device
  static async authenticateDevice(deviceIP, username, password) {
    try {
      console.log(`🔐 Authenticating with device: ${deviceIP}`);
      
      // Note: This is a generic implementation
      // You'll need to adjust based on your specific biometric device API
      // Most devices use HTTP POST with form data for authentication
      
      const formData = qs.stringify({
        username: username,
        password: password
      });

      const response = await axios.post(`http://${deviceIP}/login`, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        timeout: this.defaultTimeout,
        validateStatus: (status) => status < 500
      });

      if (response.status === 200 || response.status === 302) {
        // Extract session cookies if available
        const cookies = response.headers['set-cookie'];
        const sessionCookie = cookies ? cookies[0].split(';')[0] : null;
        
        console.log('✅ Authentication successful');
        return {
          success: true,
          message: 'Authentication successful',
          data: {
            deviceIP,
            authenticated: true,
            sessionCookie,
            deviceInfo: response.data || {}
          }
        };
      } else {
        throw new Error(`Authentication failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Authentication failed for device ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Authentication failed. Check credentials.',
        error: error.message,
        data: {
          deviceIP,
          errorType: error.code || 'auth_error'
        }
      };
    }
  }

  // Connect to device and store session
  static async connectToDevice(deviceIP, username, password) {
    try {
      const authResult = await this.authenticateDevice(deviceIP, username, password);
      
      if (authResult.success) {
        // Store device session
        const deviceSession = {
          deviceIP,
          username,
          connectedAt: new Date(),
          sessionCookie: authResult.data.sessionCookie,
          deviceInfo: authResult.data.deviceInfo,
          lastActivity: new Date()
        };

        // Store in memory (in production, you'd want to persist this)
        if (!this.connectedDevices) {
          this.connectedDevices = new Map();
        }
        this.connectedDevices.set(deviceIP, deviceSession);

        // Get device information
        const deviceInfo = await this.getDeviceInfo(deviceIP);
        
        return {
          success: true,
          message: 'Device connected successfully',
          data: {
            ...deviceSession,
            deviceInfo: deviceInfo.success ? deviceInfo.data : null
          }
        };
      }
      
      return authResult;
    } catch (error) {
      console.error(`❌ Failed to connect to device ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to connect to device',
        error: error.message
      };
    }
  }

  // Disconnect from device
  static async disconnectFromDevice(deviceIP) {
    try {
      if (this.connectedDevices && this.connectedDevices.has(deviceIP)) {
        const session = this.connectedDevices.get(deviceIP);
        
        // Attempt logout
        try {
          await axios.post(`http://${deviceIP}/logout`, {}, {
            headers: {
              'Cookie': session.sessionCookie || ''
            },
            timeout: 5000
          });
        } catch (logoutError) {
          console.warn('Logout request failed, but removing session anyway:', logoutError.message);
        }
        
        // Remove from connected devices
        this.connectedDevices.delete(deviceIP);
        
        console.log(`✅ Disconnected from device: ${deviceIP}`);
        return {
          success: true,
          message: 'Device disconnected successfully',
          data: { deviceIP }
        };
      }
      
      return {
        success: true,
        message: 'Device was not connected',
        data: { deviceIP }
      };
    } catch (error) {
      console.error(`❌ Error disconnecting from device ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to disconnect from device',
        error: error.message
      };
    }
  }

  // Get device information
  static async getDeviceInfo(deviceIP) {
    try {
      const session = this.connectedDevices?.get(deviceIP);
      
      const headers = {};
      if (session?.sessionCookie) {
        headers['Cookie'] = session.sessionCookie;
      }

      const response = await axios.get(`http://${deviceIP}/api/device/info`, {
        headers,
        timeout: this.defaultTimeout
      });

      if (response.status === 200) {
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(`Failed to get device info: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Failed to get device info for ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to get device information',
        error: error.message
      };
    }
  }

  // Get attendance logs from device
  static async getAttendanceLogs(deviceIP, startDate = null, endDate = null) {
    try {
      const session = this.connectedDevices?.get(deviceIP);
      
      if (!session) {
        throw new Error('Device not connected. Please connect first.');
      }

      let url = `http://${deviceIP}/api/attendance/logs`;
      const params = new URLSearchParams();
      
      if (startDate) params.append('startDate', startDate);
      if (endDate) params.append('endDate', endDate);
      
      if (params.toString()) {
        url += '?' + params.toString();
      }

      const response = await axios.get(url, {
        headers: {
          'Cookie': session.sessionCookie || ''
        },
        timeout: 30000 // Longer timeout for data retrieval
      });

      if (response.status === 200) {
        // Update last activity
        session.lastActivity = new Date();
        
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(`Failed to get attendance logs: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Failed to get attendance logs from ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to retrieve attendance logs',
        error: error.message
      };
    }
  }

  // Get users from device
  static async getDeviceUsers(deviceIP) {
    try {
      const session = this.connectedDevices?.get(deviceIP);
      
      if (!session) {
        throw new Error('Device not connected. Please connect first.');
      }

      const response = await axios.get(`http://${deviceIP}/api/users`, {
        headers: {
          'Cookie': session.sessionCookie || ''
        },
        timeout: this.defaultTimeout
      });

      if (response.status === 200) {
        session.lastActivity = new Date();
        
        return {
          success: true,
          data: response.data
        };
      } else {
        throw new Error(`Failed to get users: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Failed to get users from ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to retrieve user list',
        error: error.message
      };
    }
  }

  // Get device status
  static async getDeviceStatus(deviceIP) {
    try {
      const session = this.connectedDevices?.get(deviceIP);
      
      if (!session) {
        throw new Error('Device not connected. Please connect first.');
      }

      const response = await axios.get(`http://${deviceIP}/api/status`, {
        headers: {
          'Cookie': session.sessionCookie || ''
        },
        timeout: this.defaultTimeout
      });

      if (response.status === 200) {
        session.lastActivity = new Date();
        
        return {
          success: true,
          data: {
            ...response.data,
            connectedAt: session.connectedAt,
            lastActivity: session.lastActivity
          }
        };
      } else {
        throw new Error(`Failed to get device status: ${response.status}`);
      }
    } catch (error) {
      console.error(`❌ Failed to get device status from ${deviceIP}:`, error.message);
      return {
        success: false,
        message: 'Failed to retrieve device status',
        error: error.message
      };
    }
  }

  // Get list of connected devices
  static async getConnectedDevices() {
    try {
      const devices = [];
      
      if (this.connectedDevices) {
        for (const [deviceIP, session] of this.connectedDevices) {
          // Check if device is still responsive
          const statusCheck = await this.testConnection(deviceIP);
          
          devices.push({
            deviceIP,
            username: session.username,
            connectedAt: session.connectedAt,
            lastActivity: session.lastActivity,
            status: statusCheck.success ? 'connected' : 'disconnected',
            deviceInfo: session.deviceInfo
          });
        }
      }
      
      return {
        success: true,
        data: devices
      };
    } catch (error) {
      console.error('❌ Error getting connected devices:', error.message);
      return {
        success: false,
        message: 'Failed to get connected devices',
        error: error.message
      };
    }
  }

  // Calculate working hours between check-in and check-out times
  static calculateWorkingHours(checkIn, checkOut) {
    if (!checkIn) return 0;
    
    try {
      const inTime = new Date(`1970-01-01T${checkIn}`);
      const outTime = checkOut ? new Date(`1970-01-01T${checkOut}`) : new Date();
      
      const diffMs = outTime - inTime;
      const diffHours = diffMs / (1000 * 60 * 60);
      
      return Math.max(0, diffHours).toFixed(2);
    } catch (error) {
      console.error('Error calculating working hours:', error);
      return 0;
    }
  }

  // Clean up inactive device sessions
  static cleanupInactiveSessions() {
    if (!this.connectedDevices) return;
    
    const now = new Date();
    const inactiveThreshold = 30 * 60 * 1000; // 30 minutes
    
    for (const [deviceIP, session] of this.connectedDevices) {
      if (now - session.lastActivity > inactiveThreshold) {
        console.log(`🧹 Cleaning up inactive session for device: ${deviceIP}`);
        this.connectedDevices.delete(deviceIP);
      }
    }
  }
}

// Auto-cleanup inactive sessions every 10 minutes
setInterval(() => {
  BiometricBackendService.cleanupInactiveSessions();
}, 10 * 60 * 1000);

module.exports = BiometricBackendService;
