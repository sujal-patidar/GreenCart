import mongoose from "mongoose";

const userDeleteRequestSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
}, { timestamps: true })

const UserDeleteRequest = mongoose.models.userDeleteRequest || mongoose.model('UserDeleteRequest', userDeleteRequestSchema)

export default UserDeleteRequest
