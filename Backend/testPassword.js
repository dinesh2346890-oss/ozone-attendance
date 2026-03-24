const bcrypt = require('bcrypt');

async function testPassword() {
  const password = 'admin123';
  
  // Hash the password
  const hash = await bcrypt.hash(password, 10);
  console.log('🔐 Original password:', password);
  console.log('🔐 Generated hash:', hash);
  
  // Test the comparison
  const match1 = await bcrypt.compare(password, hash);
  console.log('🔐 Direct comparison result:', match1);
  
  // Test with different password
  const match2 = await bcrypt.compare('wrongpassword', hash);
  console.log('🔐 Wrong password comparison:', match2);
}

testPassword();
