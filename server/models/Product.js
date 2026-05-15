import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
    name: {type: String, required: true },
    description: {type: Array, required: true},
    price: {type: Number, required: true },
    offerPrice: {type: Number, required: true },
    image: {type: Array, required: true },
    category: {type: String, required: true },
    inStock: {type: Boolean, default: true },
    dealerId: {type: String, default: null },
    status: {type: String, enum: ['approved', 'pending', 'rejected'], default: 'approved'},
}, { timestamps: true})

const Product = mongoose.models.product || mongoose.model('product', productSchema)

export default Product
