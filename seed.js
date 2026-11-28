import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';


const seedAdmin = async () => {
  try {
    await connectDB();

    // Check if an admin already exists
    const adminExists = await User.findOne({ email: 'admin@doctortracker.app' });
    if (adminExists) {
      console.log('Admin already exists in the database.');
      process.exit(0);
    }

    // Create the admin
    const admin = await User.create({
      name: 'Rizwan Admin',
      email: 'admin@doctortracker.app',
      password: 'Admin@123', // The pre-save hook will hash this automatically
    });

    console.log('Admin user created successfully:');
    console.log(`Email: ${admin.email}`);
    console.log(`Password: Admin@123`);
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedAdmin();