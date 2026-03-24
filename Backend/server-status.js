const express = require('express');
const path = require('path');

const app = express();

// Serve static files from public directory
app.use(express.static('public'));

// API endpoint to check server status
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0'
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// Main status page
app.get('/', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Backend Server Status</title>
      <style>
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #333;
        }
        
        .container {
          background: white;
          border-radius: 20px;
          box-shadow: 0 20px 40px rgba(0,0,0,0.1);
          padding: 40px;
          text-align: center;
          max-width: 500px;
          width: 90%;
        }
        
        .status-icon {
          width: 80px;
          height: 80px;
          margin: 0 auto 20px;
          background: #4CAF50;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          animation: pulse 2s infinite;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        
        .status-icon::before {
          content: "✓";
          color: white;
          font-size: 40px;
          font-weight: bold;
        }
        
        h1 {
          color: #2c3e50;
          margin-bottom: 10px;
          font-size: 2rem;
        }
        
        .status-text {
          color: #4CAF50;
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 20px;
        }
        
        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 15px;
          margin-top: 30px;
        }
        
        .info-item {
          background: #f8f9fa;
          padding: 15px;
          border-radius: 10px;
          border-left: 4px solid #667eea;
        }
        
        .info-label {
          font-size: 0.8rem;
          color: #6c757d;
          margin-bottom: 5px;
        }
        
        .info-value {
          font-weight: 600;
          color: #2c3e50;
        }
        
        .footer {
          margin-top: 30px;
          padding-top: 20px;
          border-top: 1px solid #e9ecef;
          color: #6c757d;
          font-size: 0.9rem;
        }
        
        .refresh-btn {
          background: #667eea;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.9rem;
          margin-top: 20px;
          transition: background 0.3s;
        }
        
        .refresh-btn:hover {
          background: #5a6fd8;
        }
        
        .api-info {
          background: #e3f2fd;
          border: 1px solid #bbdefb;
          border-radius: 8px;
          padding: 15px;
          margin-top: 20px;
          text-align: left;
        }
        
        .api-info h3 {
          color: #1976d2;
          margin-bottom: 10px;
          font-size: 1rem;
        }
        
        .api-endpoint {
          font-family: 'Courier New', monospace;
          background: #f5f5f5;
          padding: 5px 8px;
          border-radius: 4px;
          font-size: 0.85rem;
          margin: 5px 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="status-icon"></div>
        <h1>Backend Server</h1>
        <div class="status-text">🚀 Server is Running</div>
        
        <div class="info-grid">
          <div class="info-item">
            <div class="info-label">Server Time</div>
            <div class="info-value" id="server-time">Loading...</div>
          </div>
          <div class="info-item">
            <div class="info-label">Uptime</div>
            <div class="info-value" id="uptime">Loading...</div>
          </div>
          <div class="info-item">
            <div class="info-label">Environment</div>
            <div class="info-value" id="environment">Loading...</div>
          </div>
          <div class="info-item">
            <div class="info-label">Version</div>
            <div class="info-value" id="version">Loading...</div>
          </div>
        </div>
        
        <div class="api-info">
          <h3>📡 API Endpoints</h3>
          <div class="api-endpoint">GET /api/status - Server status</div>
          <div class="api-endpoint">GET /health - Health check</div>
          <div class="api-endpoint">GET / - Status page</div>
        </div>
        
        <button class="refresh-btn" onclick="fetchStatus()">🔄 Refresh Status</button>
        
        <div class="footer">
          <p>🔒 ERP Backend Server • Last updated: <span id="last-updated">Loading...</span></p>
        </div>
      </div>
      
      <script>
        async function fetchStatus() {
          try {
            const response = await fetch('/api/status');
            const data = await response.json();
            
            document.getElementById('server-time').textContent = new Date(data.timestamp).toLocaleString();
            document.getElementById('uptime').textContent = formatUptime(data.uptime);
            document.getElementById('environment').textContent = data.environment;
            document.getElementById('version').textContent = data.version;
            document.getElementById('last-updated').textContent = new Date().toLocaleString();
            
            // Update status color based on response
            if (data.status === 'running') {
              document.querySelector('.status-icon').style.background = '#4CAF50';
              document.querySelector('.status-text').textContent = '🚀 Server is Running';
            }
          } catch (error) {
            document.querySelector('.status-icon').style.background = '#f44336';
            document.querySelector('.status-text').textContent = '❌ Server Error';
            console.error('Error fetching status:', error);
          }
        }
        
        function formatUptime(seconds) {
          const hours = Math.floor(seconds / 3600);
          const minutes = Math.floor((seconds % 3600) / 60);
          return hours + 'h ' + minutes + 'm';
        }
        
        // Auto-refresh every 30 seconds
        setInterval(fetchStatus, 30000);
        
        // Initial load
        fetchStatus();
      </script>
    </body>
    </html>
  `);
});

// Catch-all handler for any route
app.get('*', (req, res) => {
  res.status(404).json({
    error: 'Route not found',
    message: 'The requested endpoint does not exist',
    availableEndpoints: ['/api/status', '/health', '/']
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Backend Server Status Page running on port ${PORT}`);
  console.log(`📱 Visit: http://localhost:${PORT}`);
  console.log(`📊 API Status: http://localhost:${PORT}/api/status`);
  console.log(`💚 Health Check: http://localhost:${PORT}/health`);
});

module.exports = app;
