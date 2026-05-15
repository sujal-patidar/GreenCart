import express from 'express';
import { isAuth, login, logout, register, forgotPassword, verifyOTP, resetPassword, getAllUsers, getUserById, adminUpdateUser, adminToggleUserStatus } from '../controllers/userController.js';
import authUser from '../middlewares/authUser.js';

const userRouter = express.Router();

userRouter.post('/register', register)
userRouter.post('/login', login)
userRouter.get('/is-auth', isAuth)
userRouter.get('/logout', logout)
userRouter.post('/forgot-password', forgotPassword)
userRouter.post('/verify-otp', verifyOTP)
userRouter.post('/reset-password', resetPassword)
userRouter.get('/all-users', getAllUsers)
userRouter.get('/:userId', getUserById)
userRouter.put('/admin/update/:userId', adminUpdateUser)
userRouter.put('/admin/toggle-status/:userId', adminToggleUserStatus)

export default userRouter
