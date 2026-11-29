import express from 'express';
import Doctor from '../models/Doctor.js';
import { validateBody } from '../middleware/validate.js';
import {z} from 'zod';
import mongoose from 'mongoose';



const router = express.Router();

//Zod schema for creating a doctor
const createDoctorSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    specialization: z.string().min(2, 'Specialization is required'),
    hospital: z.string().min(2, 'Hospital is required'),
    phone: z.string().min(5, 'Valid phone number is required'),
    email: z.email('Invalid email format')
});
router.get('/', async (req, res)=>{
    try {
        const {search = '', specialization = '', page = 1, limit = 10} = req.query;
        const query = {};

        if(search){
            query.$or = [
                {name: {$regex: search, $options: 'i'}},
                {email: {$regex: search, $options: 'i'}},
            ]
        }

        if(specialization){
            query.specialization = specialization;
            console.log("query specialization: ", specialization);
        }



        //calculate pagination
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum

        //execute query with pagination and sorting

        const doctors = await Doctor.find(query)
            .sort({createdAt: -1}) //Newest first
            .skip(skip)
            .limit(limitNum)
            .lean() // .lean() makes queries faster by returning plain JS objects instead of Mongoose documents

            //Get total count for pagination UI
            const total = await Doctor.countDocuments(query);

            res.json({
                data: doctors,
                meta:{
                    total,
                    page: pageNum,
                    limit: limitNum,
                    totalPages: Math.ceil(total/limitNum)
                }
            })
    } catch (error) {
        res.status(500).json({message: 'Server Error', error: error.message});
    }
});

router.get('/:id', async(req,res)=>{
    console.log("Get by id: ", req.params);
    try {
        if(!mongoose.Types.ObjectId.isValid(req.params.id)){
            return res.status(400).json({message: 'Invalid Doctor ID format'});
        }

        const doctor = await Doctor.findById(req.params.id);

        if(!doctor){
            return res.status(404).json({message: "Doctor not found"});
        }

        res.json({data:doctor})
    } catch (error) {
        res.status(500).json({message: 'Server Error', error: error.message});
    }
})

// POST /api/doctors

router.post('/', validateBody(createDoctorSchema), async (req, res)=>{
    console.log("doctor's post request");
    try {
        const doctor = await Doctor.create(req.body);
        res.status(201).json({data: doctor});
    } catch (error) {
        if(error.code === 11000){
            return res.status(400).json({message: 'A doctor withthis email already exists'});
        }

        res.status(500).json({message:'Server Error', error: error.message})
    }
})

export default router;