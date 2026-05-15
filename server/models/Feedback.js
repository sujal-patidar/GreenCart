import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    rating: { type: Number, min: 1, max: 5 },
    text: { type: String, required: true },
    userName: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order', required: true },
}, { timestamps: true });

export default mongoose.model('Feedback', feedbackSchema);
