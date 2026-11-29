import dotenv from 'dotenv';
dotenv.config();
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js'
import Patient from './models/Patient.js';


const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});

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
    
    let doctors = [
      { name: 'Dr. Ananya Rao', specialization: 'Cardiology', hospital: 'Apollo Hospital', phone: '+91 9876543210', email: 'ananya@apollo.com' },
      { name: 'Dr. Vikram Mehta', specialization: 'Neurology', hospital: 'Fortis Healthcare', phone: '+91 9876543211', email: 'vikram@fortis.com' },
      { name: 'Dr. Sara Iqbal', specialization: 'Pediatrics', hospital: 'Max Super Speciality', phone: '+91 9876543212', email: 'sara@max.com' },
      { name: 'Dr. Rohan Das', specialization: 'Orthopedics', hospital: 'Manipal Hospital', phone: '+91 9876543213', email: 'rohan@manipal.com' },
      { name: 'Dr. Neha Kulkarni', specialization: 'Dermatology', hospital: 'Ruby Hall Clinic', phone: '+91 9876543214', email: 'neha@rubyhall.com' },
    ];

    doctors = await Doctor.insertMany(doctors);
    console.log('✅ 5 Doctors created');

    await Patient.insertMany([
      { name: 'Rahul Sharma', age: 45, gender: 'Male', condition: 'Diabetes', contact: '555-0101', doctor: doctors[0]._id },
      { name: 'Meera Patel', age: 32, gender: 'Female', condition: 'Hypertension', contact: '555-0102', doctor: doctors[3]._id },
      { name: 'Arjun Khan', age: 60, gender: 'Male', condition: 'Cardiac', contact: '555-0103', doctor: doctors[3]._id },
      { name: 'Sneha Desai', age: 28, gender: 'Female', condition: 'Migraine', contact: '555-0104', doctor: doctors[1]._id },
      { name: 'Karan Singh', age: 50, gender: 'Male', condition: 'Diabetes', contact: '555-0105', doctor: doctors[1]._id },
      { name: 'Riya Gupta', age: 8, gender: 'Female', condition: 'Asthma', contact: '555-0106', doctor: doctors[2]._id },
    ]);
    console.log('✅ 6 Patients created');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();