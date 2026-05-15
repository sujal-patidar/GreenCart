import cookieParser from 'cookie-parser';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import cors from 'cors';
import connectDB from './configs/db.js';
import 'dotenv/config';
import userRouter from './routes/userRoute.js';
import adminRouter from './routes/adminRoute.js';
import connectCloudinary from './configs/cloudinary.js';
import productRouter from './routes/productRoute.js';
import cartRouter from './routes/cartRoute.js';
import addressRouter from './routes/addressRoute.js';
import orderRouter from './routes/orderRoute.js';

import feedbackComplainRoutes from './routes/feedbackComplainRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import contactRouter from './routes/contactRoute.js';
import preferencesRouter from './routes/userPreferencesRoute.js';
import dealerRouter from './routes/dealerRoute.js';
import newsletterRouter from './routes/newsletterRoute.js'; 

const app = express();
const port = process.env.PORT || 4000;

await connectDB()
await connectCloudinary()

const allowedOrigins = [process.env.FRONTEND_URL || 'http://localhost:5173']


app.use('/uploads', express.static('uploads'));

app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());
app.use(cors({origin: allowedOrigins, credentials: true}));

const apiLimiter = rateLimit({ 
    windowMs: 15 * 60 * 1000, 
    max: 1000, 
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' } 
});
app.use('/api/', apiLimiter);
app.use('/api/category', categoryRoutes);

app.get('/', (req, res) => res.send("API is Working"));

app.use('/api/user', userRouter)
app.use('/api/dealer', dealerRouter)
app.use('/api/admin', adminRouter)
app.use('/api/contact', contactRouter);
app.use('/api/product', productRouter)
app.use('/api/cart', cartRouter)
app.use('/api/address', addressRouter)
app.use('/api/order', orderRouter)
app.use('/api/feedback-complain', feedbackComplainRoutes);
app.use('/api/preferences', preferencesRouter);
app.use('/api/newsletter', newsletterRouter);

app.listen(port, ()=>{
    console.log(`Server is running on http://localhost:${port}`)
})
