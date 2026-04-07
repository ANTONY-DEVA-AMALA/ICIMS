const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/database');
require('dotenv').config();
const User = require('./models/User');

const forceFix = async () => {
  try {
    await connectDB();
    
    console.log('🔧 FORCE FIXING ADMIN...');
    
    // Delete all users
    await User.deleteMany({});
    console.log('✅ All users deleted');
    
    // Generate hash using different method
    const plainPassword = 'admin123';
    const salt = bcrypt.genSaltSync(10);
    const hash = bcrypt.hashSync(plainPassword, salt);
    
    console.log('Generated hash:', hash);
    
    // Create admin with hash
    const admin = await User.create({
      email: 'admin@icims.com',
      password: hash,
      role: 'admin',
      isVerified: true,
      isActive: true,
      profileCompleted: true
    });
    
    console.log('✅ Admin created');
    
    // Test the password
    const testAdmin = await User.findById(admin._id).select('+password');
    
    // Test using bcrypt.compare directly
    const bcryptResult = await bcrypt.compare('admin123', testAdmin.password);
    console.log('bcrypt.compare result:', bcryptResult);
    
    // Test using model method
    const modelResult = await testAdmin.matchPassword('admin123');
    console.log('model.matchPassword result:', modelResult);
    
    if (bcryptResult && modelResult) {
      console.log('✅✅✅ ADMIN LOGIN WILL WORK!');
    } else {
      console.log('❌ Still not working. Check bcrypt installation.');
      console.log('Run: npm uninstall bcryptjs && npm install bcryptjs');
    }
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

forceFix();