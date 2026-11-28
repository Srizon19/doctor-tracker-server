import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
},{timestamps: true});


userSchema.pre('save', async function () {
  // If the password hasn't been modified, don't re-hash it
  if (!this.isModified('password')) return;
  
  // Hash the password with 12 salt rounds
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  
});


userSchema.methods.matchPassword= async function(enteredPass){
    return await bcrypt.compare(enteredPass, this.password);
}

export default mongoose.model('User',userSchema);