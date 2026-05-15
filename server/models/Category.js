import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    image: {
        type: String,
        required: true
    },
    dealerId: {type: String, default: null },
    status: {type: String, enum: ['approved', 'pending', 'rejected'], default: 'approved'},
}, { timestamps: true });

const Category = mongoose.model('Category', categorySchema);
export default Category;
