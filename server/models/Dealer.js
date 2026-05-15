import mongoose from "mongoose";

const dealerSchema = new mongoose.Schema({
    companyName: { type: String, required: true },
    companyAddress: { type: String, required: true },
    gstNumber: { type: String, required: true, unique: true },
    companyEmail: { type: String, required: true },
    companyPhone: { type: String, required: true },
    interestedCategories: [{ type: String, required: true }],
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    serviceArea: { type: String, enum: ['Old Ahmedabad', 'New Ahmedabad'], default: 'Old Ahmedabad' },
    resetOTP: { type: String, default: undefined },
    resetOTPExpiry: { type: Number, default: undefined },
    loginOTP: { type: String, default: undefined },
    loginOTPExpiry: { type: Number, default: undefined },
    twoFactorAuth: { type: Boolean, default: false },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
}, { minimize: false, timestamps: true })

const Dealer = mongoose.models.dealer || mongoose.model('Dealer', dealerSchema)

export default Dealer
