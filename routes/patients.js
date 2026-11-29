import express from 'express';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import { validateBody } from '../middleware/validate.js';
import {z} from 'zod';
import mongoose from 'mongoose';


const router = express.Router();

// Zod schema for creating/editing a patient
const patientSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  age: z.number().min(0, 'Age must be positive'),
  gender: z.enum(['Male', 'Female', 'Other']),
  condition: z.string().min(2, 'Condition is required'),
  contact: z.string().min(5, 'Valid contact number required'),
  doctor: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid Doctor ID format') // Validates it's a Mongo ID
});

router.get('/', async (req, res) => {
  try {
    const { search = '', condition = '', doctorId = '', page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { contact: { $regex: search, $options: 'i' } },
      ];
    }

    if (condition) {
      query.condition = condition;
    }

    if (doctorId) {
      query.doctor = doctorId;
    }

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Fetch patients and populate the doctor's name and specialization
    const patients = await Patient.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .populate('doctor', 'name specialization') // Only fetch specific fields from Doctor
      .lean();

    const total = await Patient.countDocuments(query);

    res.json({
      data: patients,
      meta: {
        total,
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(total / limitNum),
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});



router.post('/', validateBody(patientSchema), async (req, res) => {
  try {
    // 1. Verify the doctor actually exists before assigning a patient
    const doctorExists = await Doctor.findById(req.body.doctor);
    if (!doctorExists) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // 2. Create the patient
    const patient = await Patient.create(req.body);
    res.status(201).json({ data: patient });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.put('/:id', validateBody(patientSchema.partial()), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid Patient ID format' });
    }

    const patient = await Patient.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true } // Return the updated document, run Zod/Mongoose validation
    );

    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ data: patient });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});


router.delete('/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid Patient ID format' });
    }

    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    res.json({ message: 'Patient deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

export default router;