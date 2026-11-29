import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        index: true
    },
    specialization: {
        type: String,
        required: true,
        index: true
    },
    hospital:{
        type: String,
        required: true
    },
    phone:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    }
},{timestamps: true});

doctorSchema.index({createdAt: -1});

export default mongoose.model('Doctor', doctorSchema);