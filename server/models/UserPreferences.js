import mongoose from "mongoose";

const userPreferencesSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    emailDeliveryUpdates: { type: Boolean, default: true },
    emailPromotions: { type: Boolean, default: true },
    twoFactorAuth: { type: Boolean, default: false },
}, { timestamps: true });

const UserPreferences = mongoose.models.userpreferences || mongoose.model('UserPreferences', userPreferencesSchema);

export default UserPreferences;
