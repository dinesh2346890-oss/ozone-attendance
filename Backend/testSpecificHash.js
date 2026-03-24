const bcrypt = require('bcrypt');

async function testSpecificHash() {
  const password = 'admin123';
  const storedHash = '$2b$10$0outTE.ac32JKOYMfShdO.Vdo/ZNbh7RWHVp4NzTiDwGKoDLAc8Ra';
  
  console.log('🔐 Testing password:', password);
  console.log('🔐 Against hash:', storedHash);
  
  const match = await bcrypt.compare(password, storedHash);
  console.log('🔐 Comparison result:', match);
  
  // Test with different passwords
  const tests = ['admin123', 'password123', 'admin', '123456'];
  
  for (const testPwd of tests) {
    const testMatch = await bcrypt.compare(testPwd, storedHash);
    console.log(`🔐 "${testPwd}" -> ${testMatch}`);
  }
}

testSpecificHash();
