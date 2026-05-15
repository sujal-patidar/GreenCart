import { v2 as cloudinary } from "cloudinary"
import Product from "../models/Product.js"
import Category from "../models/Category.js"
import Dealer from "../models/Dealer.js"
import { sendMail } from '../utils/sendMail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getProductStatusEmail } from '../utils/emailTemplates.js';

export const addProduct = async (req, res)=>{
    try {
        let productData = JSON.parse(req.body.productData)
        const images = req.files

        let imagesUrl = await Promise.all(
            images.map(async (item)=>{
                let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
                return result.secure_url
            })
        )

        const newProduct = await Product.create({...productData, image: imagesUrl})
        return res.status(201).json({success: true, message: "Product Added", product: newProduct})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to add product' })
    }
}

export const productList = async (req, res)=>{
    try {
        const validCategories = await Category.find({}, 'name')
        const validCategoryNames = validCategories.map(cat => cat.name)
        
        const products = await Product.find({ category: { $in: validCategoryNames } })
        return res.status(200).json({success: true, products})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch products' })
    }
}

export const productById = async (req, res)=>{
    try {
        const { id } = req.body
        const product = await Product.findById(id)
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch product' })
    }
}

export const changeStock = async (req, res)=>{
    try {
        const { id, inStock } = req.body
        const product = await Product.findByIdAndUpdate(id, {inStock}, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: "Stock Updated", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update stock' })
    }
}

export const deleteProduct = async (req, res)=>{
    try {
        const { id } = req.body
        const product = await Product.findByIdAndDelete(id)
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: "Product Deleted"})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete product' })
    }
}

export const updateProduct = async (req, res)=>{
    try {
        const { id } = req.params
        let productData = JSON.parse(req.body.productData)
        const images = req.files

        let updateData = { ...productData }

        if (images && images.length > 0) {
            let imagesUrl = await Promise.all(
                images.map(async (item)=>{
                    let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
                    return result.secure_url
                })
            )
            updateData.image = imagesUrl
        }

        const product = await Product.findByIdAndUpdate(id, updateData, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: "Product Updated", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update product' })
    }
}

export const dealerAddProduct = async (req, res)=>{
    try {
        let productData = JSON.parse(req.body.productData)
        const images = req.files
        const dealerId = req.body.dealerId

        let imagesUrl = await Promise.all(
            images.map(async (item)=>{
                let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
                return result.secure_url
            })
        )

        const product = await Product.create({...productData, image: imagesUrl, dealerId, status: 'approved'})
        return res.status(201).json({success: true, message: "Product added and live", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to add product' })
    }
}

export const dealerProductList = async (req, res)=>{
    try {
        const dealerId = req.body.dealerId
        const products = await Product.find({dealerId})
        return res.status(200).json({success: true, products})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch products' })
    }
}

export const dealerUpdateProduct = async (req, res)=>{
    try {
        const { id } = req.params
        let productData = JSON.parse(req.body.productData)
        const images = req.files

        let updateData = { ...productData }

        if (images && images.length > 0) {
            let imagesUrl = await Promise.all(
                images.map(async (item)=>{
                    let result = await cloudinary.uploader.upload(item.path, {resource_type: 'image'});
                    return result.secure_url
                })
            )
            updateData.image = imagesUrl
        }

        const product = await Product.findByIdAndUpdate(id, updateData, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: "Product Updated", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update product' })
    }
}

export const dealerDeleteProduct = async (req, res)=>{
    try {
        const { id } = req.body
        const product = await Product.findByIdAndDelete(id)
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: "Product Deleted"})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete product' })
    }
}

export const getApprovedProducts = async (req, res)=>{
    try {
        const products = await Product.find({status: 'approved'})
        return res.status(200).json({success: true, products})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch products' })
    }
}

export const getProductsByArea = async (req, res)=>{
    try {
        const { area } = req.body;
        if (!area) return res.status(400).json({ success: false, message: 'Service area is required' });

        const dealersInArea = await Dealer.find({ serviceArea: area, status: 'active' });
        const dealerIds = dealersInArea.map(dealer => dealer._id);

        const products = await Product.find({
            status: 'approved',
            dealerId: { $in: dealerIds }
        });

        return res.status(200).json({ success: true, products });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch products' });
    }
}

export const getPendingProducts = async (req, res)=>{
    try {
        const products = await Product.find({status: 'pending'})
        return res.status(200).json({success: true, products})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch products' })
    }
}

export const approveProduct = async (req, res)=>{
    try {
        const { productId } = req.body
        const product = await Product.findByIdAndUpdate(productId, {status: 'approved'}, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});

        if (product.dealerId) {
            try {
                const dealer = await Dealer.findById(product.dealerId);
                if (dealer) {
                    const logoPath = await getLogoPath();
                    const logoAttachment = getLogoCIDAttachment(logoPath);
                    const logoHTML = getLogoHTML(logoPath);

                    await sendMail({
                        to: dealer.email,
                        subject: 'Product Approved - GreenCart',
                        html: getProductStatusEmail(dealer.name, product.name, 'approved', null, logoHTML),
                        attachments: logoAttachment ? [logoAttachment] : []
                    });
                }
            } catch (mailError) {
                console.error('[Mail Error] Product approval notification failed:', mailError.message);
            }
        }

        return res.status(200).json({success: true, message: "Product Approved", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to approve product' })
    }
}

export const rejectProduct = async (req, res)=>{
    try {
        const { productId, reason } = req.body
        const product = await Product.findByIdAndUpdate(productId, {status: 'rejected'}, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});

        if (product.dealerId) {
            try {
                const dealer = await Dealer.findById(product.dealerId);
                if (dealer) {
                    const logoPath = await getLogoPath();
                    const logoAttachment = getLogoCIDAttachment(logoPath);
                    const logoHTML = getLogoHTML(logoPath);

                    await sendMail({
                        to: dealer.email,
                        subject: 'Product Rejected - GreenCart',
                        html: getProductStatusEmail(dealer.name, product.name, 'rejected', reason, logoHTML),
                        attachments: logoAttachment ? [logoAttachment] : []
                    });
                }
            } catch (mailError) {
                console.error('[Mail Error] Product rejection notification failed:', mailError.message);
            }
        }

        return res.status(200).json({success: true, message: "Product Rejected", product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to reject product' })
    }
}

export const dealerToggleStock = async (req, res)=>{
    try {
        const { productId, inStock } = req.body
        const product = await Product.findByIdAndUpdate(productId, {inStock}, {new: true})
        if (!product) return res.status(404).json({success: false, message: "Product not found"});
        return res.status(200).json({success: true, message: `Product marked as ${inStock ? 'In Stock' : 'Out of Stock'}`, product})
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update stock' })
    }
}

