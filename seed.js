import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Patient from './models/Patient.js';

dotenv.config();

// Helper to generate dates in the past
const monthsAgo = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() - n);
  return d;
};

const seedData = async () => {
  try {
    await connectDB();
    await User.deleteMany({});
    await Doctor.deleteMany({});
    await Patient.deleteMany({});

    await User.create({ name: 'Admin', email: 'admin@doctortracker.app', password: 'Admin@123' });

    const doctors = await Doctor.insertMany([
      { name: 'Dr. Ananya Rao', specialization: 'Cardiology', hospital: 'Apollo Hospital', phone: '+91 9876543210', email: 'ananya@apollo.com' },
      { name: 'Dr. Vikram Mehta', specialization: 'Neurology', hospital: 'Fortis Healthcare', phone: '+91 9876543211', email: 'vikram@fortis.com' },
      { name: 'Dr. Sara Iqbal', specialization: 'Pediatrics', hospital: 'Max Super Speciality', phone: '+91 9876543212', email: 'sara@max.com' },
      { name: 'Dr. Rohan Das', specialization: 'Orthopedics', hospital: 'Manipal Hospital', phone: '+91 9876543213', email: 'rohan@manipal.com' },
      { name: 'Dr. Neha Kulkarni', specialization: 'Dermatology', hospital: 'Ruby Hall Clinic', phone: '+91 9876543214', email: 'neha@rubyhall.com' },
    ]);

    // Notice we are passing createdAt to backdate the patients
    await Patient.insertMany([
      { name: 'Rahul Sharma', age: 45, gender: 'Male', condition: 'Diabetes', contact: '555-0101', doctor: doctors[0]._id, createdAt: monthsAgo(5) },
      { name: 'Meera Patel', age: 32, gender: 'Female', condition: 'Hypertension', contact: '555-0102', doctor: doctors[0]._id, createdAt: monthsAgo(4) },
      { name: 'Arjun Khan', age: 60, gender: 'Male', condition: 'Cardiac', contact: '555-0103', doctor: doctors[0]._id, createdAt: monthsAgo(3) },
      { name: 'Sneha Desai', age: 28, gender: 'Female', condition: 'Migraine', contact: '555-0104', doctor: doctors[1]._id, createdAt: monthsAgo(2) },
      { name: 'Karan Singh', age: 50, gender: 'Male', condition: 'Diabetes', contact: '555-0105', doctor: doctors[1]._id, createdAt: monthsAgo(1) },
      { name: 'Riya Gupta', age: 8, gender: 'Female', condition: 'Asthma', contact: '555-0106', doctor: doctors[2]._id, createdAt: monthsAgo(0) },
      { name: 'Amit Verma', age: 35, gender: 'Male', condition: 'Cardiac', contact: '555-0107', doctor: doctors[3]._id, createdAt: monthsAgo(3) },
      { name: 'Priya Nair', age: 40, gender: 'Female', condition: 'Diabetes', contact: '555-0108', doctor: doctors[3]._id, createdAt: monthsAgo(2) },
    ]);

    console.log('✅ Seeded with historical data!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();