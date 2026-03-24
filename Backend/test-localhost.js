const http = require('http');

// Test function to check localhost connectivity
function testLocalhost() {
  console.log('🧪 Testing localhost:5000 connectivity...\n');

  // Test 1: Basic connectivity
  console.log('1. Testing basic connection...');
  const options1 = {
    hostname: 'localhost',
    port: 5000,
    path: '/',
    method: 'GET',
    timeout: 5000
  };

  const req1 = http.request(options1, (res) => {
    console.log('✅ Basic connection - Status:', res.statusCode);
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('📄 Response:', data.substring(0, 100) + '...\n');
    });
  });

  req1.on('error', (e) => {
    console.log('❌ Basic connection failed:', e.message);
  });

  req1.end();

  // Test 2: Users endpoint
  console.log('2. Testing users endpoint...');
  const options2 = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/users/all',
    method: 'GET',
    timeout: 5000,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const req2 = http.request(options2, (res) => {
    console.log('✅ Users endpoint - Status:', res.statusCode);
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('📊 Users response length:', data.length, 'bytes');
      try {
        const parsed = JSON.parse(data);
        console.log('👥 Users count:', parsed.users ? parsed.users.length : 0);
        if (parsed.users && parsed.users.length > 0) {
          console.log('📋 First user:', parsed.users[0].username || parsed.users[0].name);
        }
      } catch (e) {
        console.log('❌ JSON parse error:', e.message);
        console.log('Raw response:', data.substring(0, 200));
      }
      console.log('');
    });
  });

  req2.on('error', (e) => {
    console.log('❌ Users endpoint failed:', e.message);
  });

  req2.end();

  // Test 3: Test endpoint
  console.log('3. Testing test endpoint...');
  const options3 = {
    hostname: 'localhost',
    port: 5000,
    path: '/test/ping',
    method: 'GET',
    timeout: 5000
  };

  const req3 = http.request(options3, (res) => {
    console.log('✅ Test endpoint - Status:', res.statusCode);
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('🏓 Test response:', data);
    });
  });

  req3.on('error', (e) => {
    console.log('❌ Test endpoint failed:', e.message);
  });

  req3.end();
}

// Test database connection
function testDatabase() {
  console.log('4. Testing database connection...');
  try {
    const { connectToMongoDB } = require('./config/db');
    
    connectToMongoDB().then(() => {
      console.log('✅ Database connected successfully');
      const { getDB } = require('./config/db');
      const db = getDB();
      
      db.collection('users').countDocuments().then(count => {
        console.log('🗄️ Database users count:', count);
        
        if (count > 0) {
          db.collection('users').find().limit(3).toArray().then(users => {
            console.log('📝 Sample users from database:');
            users.forEach((user, index) => {
              console.log(`   ${index + 1}. ${user.username || user.name} (${user.department || 'No dept'})`);
            });
          });
        } else {
          console.log('⚠️ No users found in database');
        }
      }).catch(err => {
        console.log('❌ Database query error:', err.message);
      });
    }).catch(err => {
      console.log('❌ Database connection error:', err.message);
    });
  } catch (error) {
    console.log('❌ Database setup error:', error.message);
  }
}

// Run all tests
console.log('🚀 Starting localhost and employee fetch tests...\n');
testLocalhost();
setTimeout(testDatabase, 2000); // Wait 2 seconds before DB test

console.log('\n💡 If you see this, the test file is working.');
console.log('💡 Check the results above to see what\'s happening with your server.\n');
