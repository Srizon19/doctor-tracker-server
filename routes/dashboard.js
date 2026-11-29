import express from "express";
import Doctor from "../models/Doctor.js";
import Patient from "../models/Patient.js";
import { Doc } from "zod/v4/core";

const router = express.Router();

router.get('/stats', async (req, res) => {
    try {
        const totalDoctors = await Doctor.countDocuments();
        const totalPatients = await Patient.countDocuments();

        // Patients per Doctor( top 5 for the bar chart)
        const patientsPerDoctor = await Patient.aggregate([
            {$group: {_id:'$doctor', count: {$sum: 1}}},
            {
                $lookup: {
                    from: 'doctors', //collection name
                    localField: '_id',
                    foreignField: '_id',
                    as: 'doctorInfo'
                }
            },
            {$unwind: '$doctorInfo'},
            { $project: {name: '$doctorInfo.name', count:1, _id: 0}},
            {$sort: {count: -1}},
            {$limit: 5}
        ]);

        // Patient Conditions (Top 4 for the Donut Chart)
        const conditionStats = await Patient.aggregate([
            {$group: {_id: '$condition', value:{$sum: 1}}},
            {$sort: {value: -1}},
            {$limit: 4}
        ])


        //const patients over time (grouped by month)

        const patientsOverTime = await Patient.aggregate([
            {
                $group:{
                    _id: {$month: '$createdAt'},
                    count: {$sum: 1}
                }
            },
            {$sort: {_id: 1}}
        ]);

        res.json(
            {
                stats:{
                    totalDoctors,
                    totalPatients,
                    avgPatientsPerDoctor: totalDoctors === 0? 0 : (totalPatients/totalDoctors).toFixed(1)
                },

                charts:{
                    patientsPerDoctor,
                    conditionStats,
                    patientsOverTime
                }
            }
        )
    } catch (error) {
       res.status(500).json({message: "Server Error", error: error.message}) 
    }
})

export default router;