import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {type: String, required: true },
    email: {type: String, required: true, unique: true},
    password: {type: String, required: true },
    phone: {type: String, default: '' },
    cartItems: {type: Object, default: {} },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    resetOTP: { type: String, default: undefined },
    resetOTPExpiry: { type: Number, default: undefined },
    orderOTP: { type: String, default: undefined },
    orderOTPExpiry: { type: Number, default: undefined },
    pendingOrderData: { type: Object, default: undefined },
}, {minimize: false, timestamps: true})

const User = mongoose.models.user || mongoose.model('user', userSchema)

export default User
