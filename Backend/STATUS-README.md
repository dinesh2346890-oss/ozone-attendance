# Backend Server Status Page

A professional status page to monitor your hosted backend server.

## 🚀 Features

- **Live Server Status**: Real-time server monitoring
- **Auto-refresh**: Updates every 30 seconds
- **Health Check**: API endpoint for monitoring services
- **Professional UI**: Modern, responsive design
- **Environment Info**: Shows server environment and uptime
- **API Endpoints**: Lists available endpoints

## 📋 Setup Instructions

### 1. Install Dependencies
```bash
# Copy the package.json
cp status-package.json package.json

# Install dependencies
npm install
```

### 2. Start the Server
```bash
# Production
npm start

# Development (with auto-restart)
npm run dev
```

### 3. Access the Status Page
- **Main Status Page**: `http://localhost:3000`
- **API Status**: `http://localhost:3000/api/status`
- **Health Check**: `http://localhost:3000/health`

## 🔧 Configuration

### Environment Variables
```bash
PORT=3000                    # Server port (default: 3000)
NODE_ENV=production         # Environment (development/production)
```

### Custom Port
```bash
PORT=8080 npm start
```

## 📊 API Endpoints

### GET `/api/status`
Returns server status information:
```json
{
  "status": "running",
  "timestamp": "2024-03-24T10:30:00.000Z",
  "uptime": 3600,
  "environment": "production",
  "version": "1.0.0"
}
```

### GET `/health`
Simple health check endpoint:
```
OK
```

### GET `/`
Main status page (HTML)

## 🌐 Hosting Setup

### 1. For Production Hosting
```bash
# Set production environment
export NODE_ENV=production

# Start the server
npm start
```

### 2. Using PM2 (Recommended)
```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server-status.js --name "backend-status"

# View logs
pm2 logs backend-status

# Monitor
pm2 monit
```

### 3. Docker Setup
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

### 4. Nginx Reverse Proxy
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🔍 Monitoring

### Manual Status Check
```bash
curl http://your-domain.com/api/status
```

### Automated Monitoring
```bash
# Health check script
#!/bin/bash
response=$(curl -s -o /dev/null -w "%{http_code}" http://your-domain.com/health)
if [ $response != "200" ]; then
    echo "Server is down!"
    # Send alert/email/notification
fi
```

## 🎨 Customization

### Change Colors
Edit the CSS variables in the HTML section:
```css
.status-icon {
  background: #4CAF50; /* Change this color */
}
```

### Add Custom Metrics
Add new fields to the `/api/status` endpoint:
```javascript
app.get('/api/status', (req, res) => {
  res.json({
    status: 'running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
    // Add custom metrics here
    memory: process.memoryUsage(),
    cpu: process.cpuUsage()
  });
});
```

## 🛠️ Troubleshooting

### Server Not Starting
- Check if port is in use: `lsof -i :3000`
- Verify Node.js version: `node --version` (needs v14+)
- Check logs: `npm start` shows error messages

### Status Page Not Loading
- Verify server is running: `curl http://localhost:3000/health`
- Check firewall settings
- Ensure port is accessible from your network

### API Not Responding
- Check server logs for errors
- Verify CORS settings if accessing from different domain
- Test with curl: `curl -v http://localhost:3000/api/status`

## 📞 Support

For issues:
1. Check the console logs
2. Verify all dependencies are installed
3. Ensure port is available
4. Test with curl commands

## 🔄 Updates

The page auto-refreshes every 30 seconds. You can change this in the JavaScript:
```javascript
setInterval(fetchStatus, 30000); // Change 30000 to desired milliseconds
```
