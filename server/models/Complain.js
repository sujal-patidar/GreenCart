import mongoose from 'mongoose';

const complainSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    text: { type: String, required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'order' },
    ticketId: { type: String, unique: true, sparse: true },
    subject: { type: String },
    status: {
    type: String,
    enum: ['Pending', 'In Process', 'Completed'],
    default: 'Pending'
  },
}, { timestamps: true });

export default mongoose.model('Complain', complainSchema);
