const app = require('./app');
const { connectToMongoDB } = require('./config/db');
require('dotenv').config({ path: './.env' });

const PORT = process.env.PORT || 5500;

console.log('🔧 Starting server...');
console.log('🔧 PORT:', PORT);
console.log('🔧 MONGO_URI:', process.env.MONGO_URI ? 'Set' : 'Not set');

connectToMongoDB().then(() => {
  app.listen(PORT, () => {
    console.log(`🚀 Server is running at http://localhost:${PORT}`);
    console.log('🚀 API endpoints available at http://localhost:${PORT}/api');
  });
}).catch(error => {
  console.error('❌ Failed to connect to MongoDB:', error);
  console.log('❌ Please make sure MongoDB is running');
  process.exit(1);
});
