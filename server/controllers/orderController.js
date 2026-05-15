import Order from "../models/Order.js";
import Product from "../models/Product.js";
import Address from "../models/Address.js";
import Dealer from "../models/Dealer.js";

import User from "../models/User.js"
import UserPreferences from "../models/UserPreferences.js"
import Razorpay from 'razorpay';
import { Cashfree, CFEnvironment } from 'cashfree-pg';
import crypto from 'crypto';
import { sendMail } from '../utils/sendMail.js';
import { sendBillEmail } from "../utils/billGenerator.js";
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getOTPEmail } from '../utils/emailTemplates.js';

const RAZORPAY_KEY_ID = (process.env.RAZORPAY_KEY_ID || "").replace(/['"]/g, "").trim();
const RAZORPAY_KEY_SECRET = (process.env.RAZORPAY_KEY_SECRET || "").replace(/['"]/g, "").trim();

const razorpayInstance = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

// Initialize Cashfree
const CASHFREE_APP_ID = (process.env.CASHFREE_APP_ID || "").replace(/['"]/g, "").trim();
const CASHFREE_SECRET_KEY = (process.env.CASHFREE_SECRET_KEY || "").replace(/['"]/g, "").trim();

const cashfreeInstance = new Cashfree(
  CFEnvironment.SANDBOX,
  CASHFREE_APP_ID,
  CASHFREE_SECRET_KEY
);

export const createRazorpayOrder = async (req, res) => {
  try {
    const { amount } = req.body
    const paise = Math.round(amount * 100)

    const options = {
      amount: paise,
      currency: "INR",
      receipt: `order_rcptid_${Date.now()}`
    }

    const order = await razorpayInstance.orders.create(options)
    return res.status(200).json({ success: true, order })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const createCashfreeOrder = async (req, res) => {
  try {
    const { amount, customerId, customerName, customerEmail, customerPhone } = req.body;

    const request = {
      order_amount: parseFloat(amount).toFixed(2),
      order_currency: "INR",
      order_id: `order_${Date.now()}`,
      customer_details: {
        customer_id: String(customerId),
        customer_name: customerName || "Customer",
        customer_email: customerEmail || "test@example.com",
        customer_phone: customerPhone || "9999999999",
      },
      order_meta: {
        return_url: `${req.headers.origin}/api/order/cashfree/verify?order_id={order_id}`,
      },
      order_note: "GreenCart",
    };

    const response = await cashfreeInstance.PGCreateOrder(request);
    return res.status(200).json({ success: true, order: response.data });
  } catch (error) {
    console.error('[Cashfree Error]', error.response?.data || error.message);
    return res.status(500).json({ success: false, message: error.response?.data?.message || error.message });
  }
};

export const placeOrderCOD = async (req, res)=>{
    try {
        const { userId, items, address } = req.body;
        if(!address || items.length === 0){
            return res.status(400).json({success: false, message: "Invalid data"})
        }
        
        const deliveryAddress = await Address.findById(address);
        if (!deliveryAddress) {
            return res.status(404).json({success: false, message: "Invalid address"})
        }
        
        const productIds = items.map(item => item.product);
        const products = await Product.find({ _id: { $in: productIds } });
        
        let amount = 0;
        items.forEach(item => {
            const product = products.find(p => p._id.toString() === item.product.toString());
            if (product) {
                amount += product.offerPrice * item.quantity;
            }
        });

        amount += Math.floor(amount * 0.02);

        const firstProduct = await Product.findById(items[0].product);
        const dealer = await Dealer.findOne({
            serviceArea: deliveryAddress.area,
            interestedCategories: firstProduct.category,
            status: 'active'
        });
        
        const dealerId = dealer?._id || null;
        
        if (!dealerId) {
            return res.status(404).json({success: false, message: `No dealer available for ${deliveryAddress.area}.`})
        }

        const preferences = await UserPreferences.findOne({ userId });
        const twoFactorEnabled = preferences?.twoFactorAuth || false;
        if (twoFactorEnabled) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const user = await User.findById(userId);

            user.orderOTP = otp;
            user.orderOTPExpiry = Date.now() + 10 * 60 * 1000;
            user.pendingOrderData = { userId, items, amount, address, paymentType: "COD", dealerId };
            await user.save();

            try {
                const logoPath = await getLogoPath();
                const logoAttachment = getLogoCIDAttachment(logoPath);
                const logoHTML = getLogoHTML(logoPath);

                await sendMail({
                    to: user.email,
                    subject: 'Order Confirmation OTP - GreenCart',
                    html: getOTPEmail(user.name, otp, logoHTML, "Order Confirmation"),
                    attachments: logoAttachment ? [logoAttachment] : []
                });
            } catch (err) {
                console.error('[Mail Error] Order OTP failed:', err.message);
            }

            return res.status(202).json({ success: true, message: "OTP sent to your email.", requires2FA: true });
        } else {
            const newOrder = await Order.create({
                userId,
                items,
                amount,
                address,
                paymentType: "COD",
                dealerId,
            });

            return res.status(201).json({success: true, message: "Order Placed Successfully", orderId: newOrder._id })
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}





export const getUserOrders = async (req, res)=>{
    try {
        const { userId } = req.body;
        const orders = await Order.find({
            userId,
            $or: [{paymentType: "COD"}, {isPaid: true}]
        }).populate("items.product address").sort({createdAt: -1});
        return res.status(200).json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

export const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { userId } = req.query;
        
        let query = {
            _id: orderId,
            $or: [{paymentType: "COD"}, {isPaid: true}]
        };
        
        if (userId) query.userId = userId;
        
        const order = await Order.findOne(query).populate("items.product address");
        if (!order) return res.status(404).json({ success: false, message: "Order not found" });
        
        return res.status(200).json({ success: true, order });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch order' });
    }
}

export const getAllOrders = async (req, res)=>{
    try {
        const orders = await Order.find({
            $or: [{paymentType: "COD"}, {isPaid: true}]
        }).populate("items.product address").sort({createdAt: -1});
        return res.status(200).json({ success: true, orders });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
}

export const verifyRazorpayOrder = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, userId, items, address } = req.body;

  if (!userId || !items || !address) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  try {
    const hmac = crypto.createHmac("sha256", RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generated_signature = hmac.digest("hex");

    if (generated_signature === razorpay_signature) {
      let totalPrice = 0;
      for (const item of items) {
        const product = await Product.findById(item.product);
        if (product) totalPrice += product.offerPrice * item.quantity;
      }
      const finalAmount = totalPrice + Math.floor(totalPrice * 0.02);

      const preferences = await UserPreferences.findOne({ userId });
      const twoFactorEnabled = preferences?.twoFactorAuth || false;

      const deliveryAddress = await Address.findById(address);
      if (!deliveryAddress) return res.status(400).json({success: false, message: "Invalid address"});
      
      const firstProduct = await Product.findById(items[0].product);
      const dealer = await Dealer.findOne({
        serviceArea: deliveryAddress.area,
        interestedCategories: firstProduct.category,
        status: 'active'
      });
      
      const dealerId = dealer?._id || null;
      if (!dealerId) return res.status(404).json({success: false, message: `No dealer available for ${deliveryAddress.area}.`});

      if (twoFactorEnabled) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const user = await User.findById(userId);

        user.orderOTP = otp;
        user.orderOTPExpiry = Date.now() + 10 * 60 * 1000;
        user.pendingOrderData = { userId, items, amount: finalAmount, address, paymentType: "Online (Razorpay)", isPaid: true, dealerId };
        await user.save();

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);

            await sendMail({
                to: user.email,
                subject: 'Order Confirmation OTP - GreenCart',
                html: getOTPEmail(user.name, otp, logoHTML, "Order Confirmation"),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (err) {
            console.error('[Mail Error] Razorpay OTP failed:', err.message);
        }

        return res.status(202).json({ success: true, message: "OTP sent to your email.", requires2FA: true });
      } else {
        const newOrder = await Order.create({
          userId,
          items,
          amount: finalAmount,
          address,
          paymentType: "Online (Razorpay)",
          isPaid: true,
          dealerId,
        });

        await User.findByIdAndUpdate(userId, { cartItems: {} });

        try {
          const user = await User.findById(userId);
          await sendBillEmail(newOrder._id, user.email);
          newOrder.billSent = true;
          await newOrder.save();
        } catch (emailError) {
          console.error('[Mail Error] Bill send failed:', emailError.message);
        }

        return res.status(200).json({ success: true, message: "Payment verified successfully", orderId: newOrder._id });
      }
    } else {
      return res.status(400).json({ success: false, message: "Invalid signature" });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

export const verifyCashfreeOrder = async (req, res) => {
  const { order_id, userId, items, address } = req.body;

  if (!order_id || !userId || !items || !address) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  try {
    const response = await cashfreeInstance.PGOrderFetchPayments(order_id);
    const payments = response.data;

    const successfulPayment = payments.find(p => p.payment_status === "SUCCESS");

    if (successfulPayment) {
      let totalPrice = 0;
      for (const item of items) {
        const product = await Product.findById(item.product);
        if (product) totalPrice += product.offerPrice * item.quantity;
      }
      const finalAmount = totalPrice + Math.floor(totalPrice * 0.02);

      const preferences = await UserPreferences.findOne({ userId });
      const twoFactorEnabled = preferences?.twoFactorAuth || false;

      const deliveryAddress = await Address.findById(address);
      if (!deliveryAddress) return res.status(400).json({ success: false, message: "Invalid address" });

      const firstProduct = await Product.findById(items[0].product);
      const dealer = await Dealer.findOne({
        serviceArea: deliveryAddress.area,
        interestedCategories: firstProduct.category,
        status: 'active'
      });

      const dealerId = dealer?._id || null;
      if (!dealerId) return res.status(404).json({ success: false, message: `No dealer available for ${deliveryAddress.area}.` });

      if (twoFactorEnabled) {
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const user = await User.findById(userId);

        user.orderOTP = otp;
        user.orderOTPExpiry = Date.now() + 10 * 60 * 1000;
        user.pendingOrderData = { userId, items, amount: finalAmount, address, paymentType: "Online (Cashfree)", isPaid: true, dealerId };
        await user.save();

        try {
          const logoPath = await getLogoPath();
          const logoAttachment = getLogoCIDAttachment(logoPath);
          const logoHTML = getLogoHTML(logoPath);

          await sendMail({
            to: user.email,
            subject: 'Order Confirmation OTP - GreenCart',
            html: getOTPEmail(user.name, otp, logoHTML, "Order Confirmation"),
            attachments: logoAttachment ? [logoAttachment] : []
          });
        } catch (err) {
          console.error('[Mail Error] Cashfree OTP failed:', err.message);
        }

        return res.status(202).json({ success: true, message: "OTP sent to your email.", requires2FA: true });
      } else {
        const newOrder = await Order.create({
          userId,
          items,
          amount: finalAmount,
          address,
          paymentType: "Online (Cashfree)",
          isPaid: true,
          dealerId,
        });

        await User.findByIdAndUpdate(userId, { cartItems: {} });

        try {
          const user = await User.findById(userId);
          await sendBillEmail(newOrder._id, user.email);
          newOrder.billSent = true;
          await newOrder.save();
        } catch (emailError) {
          console.error('[Mail Error] Bill send failed:', emailError.message);
        }

        return res.status(200).json({ success: true, message: "Payment verified successfully", orderId: newOrder._id });
      }
    } else {
      return res.status(400).json({ success: false, message: "Payment failed or pending" });
    }
  } catch (error) {
    return res.status(500).json({ success: false, message: "Payment verification failed" });
  }
};

export const verify2FAOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    if (!userId || !otp) return res.status(400).json({ success: false, message: 'User ID and OTP are required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    if (!user.orderOTP || user.orderOTP !== otp) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    if (Date.now() > user.orderOTPExpiry) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    const orderData = user.pendingOrderData;
    if (!orderData) return res.status(400).json({ success: false, message: 'Order data not found' });

    const newOrder = await Order.create(orderData);

    user.orderOTP = undefined;
    user.orderOTPExpiry = undefined;
    user.pendingOrderData = undefined;
    user.cartItems = {};
    await user.save();

    if (orderData.paymentType !== 'COD' && orderData.isPaid) {
      try {
        await sendBillEmail(newOrder._id, user.email);
        newOrder.billSent = true;
        await newOrder.save();
      } catch (emailError) {
        console.error('[Mail Error] Post-OTP bill failed:', emailError.message);
      }
    }

    return res.status(201).json({ success: true, message: 'Order confirmed successfully', orderId: newOrder._id });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Verification failed' });
  }
};

export const getDealerOrders = async (req, res) => {
    try {
        const { dealerId } = req.body
        const orders = await Order.find({ dealerId }).populate("items.product address").sort({ createdAt: -1 })
        return res.status(200).json({ success: true, orders })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch orders' })
    }
}

export const updateOrderStatus = async (req, res) => {
    try {
        const { orderId, dealerId, newStatus } = req.body
        if (!orderId || !dealerId || !newStatus) return res.status(400).json({ success: false, message: 'All fields are required' })

        const validStatuses = ['placed', 'processed', 'delivered']
        if (!validStatuses.includes(newStatus)) return res.status(400).json({ success: false, message: 'Invalid status' })

        const order = await Order.findById(orderId)
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

        if (order.dealerId.toString() !== dealerId) return res.status(403).json({ success: false, message: 'Unauthorized' })

        const statusProgression = { 'placed': 0, 'processed': 1, 'delivered': 2 }
        if (statusProgression[newStatus] <= statusProgression[order.orderStatus]) {
            return res.status(400).json({ success: false, message: 'Cannot move backward or same status' })
        }

        order.orderStatus = newStatus
        await order.save()
        return res.status(200).json({ success: true, message: `Status updated to ${newStatus}`, order })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update status' })
    }
}

export const confirmCODPayment = async (req, res) => {
    try {
        const { orderId, dealerId } = req.body
        if (!orderId || !dealerId) return res.status(400).json({ success: false, message: 'Order and Dealer ID required' })

        const order = await Order.findById(orderId).populate('userId')
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })

        if (order.dealerId.toString() !== dealerId) return res.status(403).json({ success: false, message: 'Unauthorized' })

        if (order.paymentType !== 'COD' || order.orderStatus !== 'delivered') {
            return res.status(400).json({ success: false, message: 'Invalid order state for COD confirmation' })
        }

        order.paymentConfirmedByCOD = true
        order.isPaid = true
        await order.save()

        try {
            await sendBillEmail(orderId, order.userId.email)
            order.billSent = true
            await order.save()
        } catch (emailError) {
            console.error('[Mail Error] COD Bill failed:', emailError.message);
        }

        return res.status(200).json({ success: true, message: 'Payment confirmed and bill sent', order })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Confirmation failed' })
    }
}

export const downloadBill = async (req, res) => {
    try {
        const { orderId } = req.params
        const userId = req.body.userId || req.user?._id
        const order = await Order.findById(orderId).populate('userId')

        if (!order) return res.status(404).json({ success: false, message: 'Order not found' })
        if (order.userId._id.toString() !== userId) return res.status(403).json({ success: false, message: 'Unauthorized' })
        if (!order.isPaid) return res.status(400).json({ success: false, message: 'Payment required' })

        const { generateBillPDF } = await import('../utils/billGenerator.js')
        const billPDF = await generateBillPDF(orderId)

        res.setHeader('Content-Type', 'application/pdf')
        res.setHeader('Content-Disposition', `attachment; filename="Invoice_${orderId.slice(-8)}.pdf"`)
        return res.status(200).send(billPDF)
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Download failed' })
    }
}

export const trackOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        if (!orderId) return res.status(400).json({ success: false, message: 'Order ID is required' });

        const order = await Order.findById(orderId).populate('items.product address');
        if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

        return res.status(200).json({ success: true, order });
    } catch (error) {
        return res.status(400).json({ success: false, message: 'Invalid Order ID format' });
    }
};

