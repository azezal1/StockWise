const mongoose = require('mongoose');
require('dotenv').config();

async function checkMongoDB() {
  try {
    console.log('🔍 Checking MongoDB connection...');
    console.log('📍 MongoDB URI:', process.env.MONGODB_URI);
    
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000
    });
    
    console.log('✅ MongoDB is connected and ready!');
    console.log('📊 Database:', mongoose.connection.name);
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('\n💡 Solutions:');
    console.log('1. Install MongoDB: https://www.mongodb.com/try/download/community');
    console.log('2. Start MongoDB service: mongod');
    console.log('3. Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas');
    console.log('4. Update MONGODB_URI in backend/.env');
    process.exit(1);
  }
}

checkMongoDB();
