import mongoose from "mongoose";

const dealerRequestSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    companyAddress: { type: String, required: true },
    gstNumber: { type: String, required: true },
    companyEmail: { type: String, required: true },
    companyPhone: { type: String, required: true },
    interestedCategories: [{ type: String, required: true }],
    email: { type: String, required: true },
    password: { type: String, required: true },
    serviceArea: { type: String, enum: ['Old Ahmedabad', 'New Ahmedabad'], default: 'Old Ahmedabad' },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String, default: '' },
}, { minimize: false, timestamps: true })

const DealerRequest = mongoose.models.dealerRequest || mongoose.model('DealerRequest', dealerRequestSchema)

export default DealerRequest
