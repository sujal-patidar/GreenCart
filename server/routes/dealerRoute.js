import express from 'express'
import { register, login, logout, forgotPassword, verifyOTP, resetPassword, sendLoginOTP, verifyLoginOTP, getDealerRequests, approveDealerRequest, rejectDealerRequest, getAllDealers, getDealerProfile, getDealerProfilePage, changeDealerPassword, changeDealerEmail, changeDealerPhone, update2FA, requestDeleteAccount, getDealerDeleteRequests, approveDeleteRequest, rejectDeleteRequest, addDealerCategories, adminUpdateDealer, adminToggleDealerStatus } from '../controllers/dealerController.js'

const dealerRouter = express.Router()

dealerRouter.post('/register', register)
dealerRouter.post('/login', login)
dealerRouter.get('/logout', logout)
dealerRouter.post('/forgot-password', forgotPassword)
dealerRouter.post('/verify-otp', verifyOTP)
dealerRouter.post('/reset-password', resetPassword)

dealerRouter.post('/send-login-otp', sendLoginOTP)
dealerRouter.post('/verify-login-otp', verifyLoginOTP)

dealerRouter.get('/requests', getDealerRequests)
dealerRouter.post('/approve-request', approveDealerRequest)
dealerRouter.post('/reject-request', rejectDealerRequest)
dealerRouter.get('/all-dealers', getAllDealers)
dealerRouter.get('/dealer-profile/:dealerId', getDealerProfile)

dealerRouter.post('/get-profile', getDealerProfilePage)
dealerRouter.post('/change-password', changeDealerPassword)
dealerRouter.post('/change-email', changeDealerEmail)
dealerRouter.post('/change-phone', changeDealerPhone)
dealerRouter.post('/update-2fa', update2FA)

dealerRouter.post('/request-delete-account', requestDeleteAccount)
dealerRouter.get('/delete-requests', getDealerDeleteRequests)
dealerRouter.post('/approve-delete-request', approveDeleteRequest)
dealerRouter.post('/reject-delete-request', rejectDeleteRequest)

dealerRouter.post('/add-categories', addDealerCategories)

dealerRouter.put('/admin/update/:dealerId', adminUpdateDealer)
dealerRouter.put('/admin/toggle-status/:dealerId', adminToggleDealerStatus)

export default dealerRouter
