import express from 'express';
import authUser from '../middlewares/authUser.js';
import { getAllOrders, getUserOrders, getOrderById, placeOrderCOD, createRazorpayOrder, verifyRazorpayOrder, createCashfreeOrder, verifyCashfreeOrder, verify2FAOTP, getDealerOrders, updateOrderStatus, confirmCODPayment, downloadBill, trackOrder } from '../controllers/orderController.js';
import authAdmin from '../middlewares/authAdmin.js';

const orderRouter = express.Router();

orderRouter.post('/cod', authUser, placeOrderCOD)

orderRouter.post('/razorpay', authUser, createRazorpayOrder);
orderRouter.post('/razorpay/verify', authUser, verifyRazorpayOrder);
orderRouter.post('/cashfree', authUser, createCashfreeOrder);
orderRouter.post('/cashfree/verify', authUser, verifyCashfreeOrder);
orderRouter.post('/verify-2fa-otp', authUser, verify2FAOTP);
orderRouter.get('/user', authUser, getUserOrders)
orderRouter.get('/admin', authAdmin, getAllOrders)
orderRouter.get('/download-bill/:orderId', authUser, downloadBill)
orderRouter.post('/dealer-orders', getDealerOrders)
orderRouter.post('/update-status', updateOrderStatus)
orderRouter.post('/confirm-cod-payment', confirmCODPayment)
orderRouter.post('/track-order', trackOrder) 
orderRouter.get('/:orderId', getOrderById)
export default orderRouter;
