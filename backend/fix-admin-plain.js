const mongoose = require('mongoose');
const connectDB = require('./config/database');
require('dotenv').config();
const User = require('./models/User');

const fixAdmin = async () => {
  try {
    await connectDB();
    
    // Delete existing admin
    await User.deleteMany({ email: 'admin@icims.com' });
    console.log('✅ Deleted existing admin');
    
    // Create admin with plain text (temporary - remove this after login)
    const admin = await User.create({
      email: 'admin@icims.com',
      password: 'admin123', // PLAIN TEXT - NOT HASHED
      role: 'admin',
      isVerified: true,
      isActive: true,
      profileCompleted: true
    });
    
    console.log('✅ Admin created with plain text password');
    console.log('📧 Email: admin@icims.com');
    console.log('🔑 Password: admin123');
    console.log('⚠️ NOTE: Password is NOT hashed (temporary fix)');
    
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
};

fixAdmin();