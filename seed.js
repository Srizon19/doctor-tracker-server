import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js'


const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Doctor.deleteMany({});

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
    
    const doctors = [
      { name: 'Dr. Ananya Rao', specialization: 'Cardiology', hospital: 'Apollo Hospital', phone: '+91 9876543210', email: 'ananya@apollo.com' },
      { name: 'Dr. Vikram Mehta', specialization: 'Neurology', hospital: 'Fortis Healthcare', phone: '+91 9876543211', email: 'vikram@fortis.com' },
      { name: 'Dr. Sara Iqbal', specialization: 'Pediatrics', hospital: 'Max Super Speciality', phone: '+91 9876543212', email: 'sara@max.com' },
      { name: 'Dr. Rohan Das', specialization: 'Orthopedics', hospital: 'Manipal Hospital', phone: '+91 9876543213', email: 'rohan@manipal.com' },
      { name: 'Dr. Neha Kulkarni', specialization: 'Dermatology', hospital: 'Ruby Hall Clinic', phone: '+91 9876543214', email: 'neha@rubyhall.com' },
    ];

    await Doctor.insertMany(doctors);
    console.log('✅ 5 Doctors created');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();