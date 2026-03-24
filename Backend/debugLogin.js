const { MongoClient } = require('mongodb');
const bcrypt = require('bcrypt');
require('dotenv').config({ path: './.env' });

const mongoURI = process.env.MONGO_URI;
const dbName = 'Attendance';

async function debugLogin() {
  const client = new MongoClient(mongoURI);
  
  try {
    await client.connect();
    const db = client.db(dbName);
    
    // Simulate the exact login process
    const username = 'admin';
    const password = 'admin123';
    const id = 'ADMIN001';
    
    console.log('🔍 Simulating login with:', { username, id, passwordProvided: !!password });
    
    const user = await db.collection('users').findOne({ username });
    console.log('🔍 User found:', user ? { username: user.username, user_id: user.user_id, hasPassword: !!user.password } : null);
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('🔐 Comparing password...');
    console.log('   Input password:', password);
    console.log('   Stored hash:', user.password);
    
    const isMatch = await bcrypt.compare(password, user.password);
    console.log('🔐 Password comparison result:', isMatch);
    
    const userIdMatch = user.user_id === id;
    console.log('🔐 User ID match:', userIdMatch);
    
    if (!isMatch || !userIdMatch) {
      console.log('❌ Login failed:', { passwordMatch: isMatch, userIdMatch, expectedUserId: user.user_id, providedUserId: id });
    } else {
      console.log('✅ Login would succeed!');
    }
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await client.close();
  }
}

debugLogin();
