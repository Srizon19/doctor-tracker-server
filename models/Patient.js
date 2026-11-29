import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true,
        index: true // Fast search by patient name
    },
    age: { 
        type: Number, 
        required: true 
    },
    gender: { 
        type: String, 
        enum: ['Male', 'Female', 'Other'], 
        required: true 
    },
    condition: { 
        type: String, 
        required: true,
        index: true // Fast filtering by condition (e.g., "Diabetes")
    },
    contact: { 
        type: String, 
        required: true 
    },
    doctor: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Doctor', 
        required: true,
        index: true // THIS IS CRUCIAL: Fast lookup for "Find all patients for Dr. Rao"
    }
},{timestamps: true});


// Compound index for date-based sorting and fitering

patientSchema.index({createdAt: -1});

export default mongoose.model('Patient', patientSchema);