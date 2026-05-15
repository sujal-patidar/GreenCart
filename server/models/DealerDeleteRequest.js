import mongoose from "mongoose";

const dealerDeleteRequestSchema = new mongoose.Schema({
    dealerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dealer', required: true },
    companyName: { type: String, required: true },
    companyEmail: { type: String, required: true },
    reason: { type: String, required: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String },
}, { timestamps: true })

const DealerDeleteRequest = mongoose.models.dealerDeleteRequest || mongoose.model('DealerDeleteRequest', dealerDeleteRequestSchema)

export default DealerDeleteRequest
