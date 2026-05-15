import express from 'express';
import upload from '../middlewares/upload.js';
import authAdmin from '../middlewares/authAdmin.js';
import { addProduct, changeStock, productById, productList, deleteProduct, updateProduct, dealerAddProduct, dealerProductList, dealerUpdateProduct, dealerDeleteProduct, getApprovedProducts, getPendingProducts, approveProduct, rejectProduct, dealerToggleStock, getProductsByArea } from '../controllers/productController.js';

const productRouter = express.Router();

productRouter.post('/add', upload.array(["images"]), authAdmin, addProduct);
productRouter.get('/list', productList)
productRouter.get('/approved', getApprovedProducts)
productRouter.post('/by-area', getProductsByArea)
productRouter.get('/pending-products', getPendingProducts)
productRouter.get('/id', productById)
productRouter.post('/stock', authAdmin, changeStock)
productRouter.post('/delete', authAdmin, deleteProduct)
productRouter.put('/update/:id', upload.array(["images"]), authAdmin, updateProduct)
productRouter.post('/approve-product', authAdmin, approveProduct)
productRouter.post('/reject-product', authAdmin, rejectProduct)

productRouter.post('/dealer-add', upload.array(["images"]), dealerAddProduct)
productRouter.post('/dealer-products', dealerProductList)
productRouter.put('/dealer-update/:id', upload.array(["images"]), dealerUpdateProduct)
productRouter.post('/dealer-delete', dealerDeleteProduct)
productRouter.post('/toggle-stock', dealerToggleStock)

export default productRouter;
