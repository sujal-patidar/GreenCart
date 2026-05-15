import Dealer from '../models/Dealer.js'
import DealerRequest from '../models/DealerRequest.js'
import DealerDeleteRequest from '../models/DealerDeleteRequest.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { sendMail } from '../utils/sendMail.js'
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js'
import { getOTPEmail, getDealerStatusEmail, getPasswordChangedEmail } from '../utils/emailTemplates.js'
import { getEmailLogo } from '../utils/emailLogo.js'

const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
}

const register = async (req, res) => {
    try {
        const { companyName, companyAddress, gstNumber, companyEmail, companyPhone, interestedCategories, email, password, serviceArea } = req.body

        if (!companyName || !companyAddress || !gstNumber || !companyEmail || !companyPhone || !interestedCategories || interestedCategories.length === 0 || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' })
        }

        if (!validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email format' })
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' })
        }

        const existingDealer = await Dealer.findOne({ $or: [{ email }, { gstNumber }] })
        const existingRequest = await DealerRequest.findOne({ $or: [{ email }, { gstNumber }], status: 'pending' })
        
        if (existingDealer) return res.status(409).json({ success: false, message: 'Dealer already exists' })
        if (existingRequest) return res.status(409).json({ success: false, message: 'Pending request exists' })

        const hashedPassword = await bcrypt.hash(password, 12)

        const dealerRequest = new DealerRequest({
            companyName, companyAddress, gstNumber, companyEmail, companyPhone,
            interestedCategories, email, password: hashedPassword,
            serviceArea: serviceArea || 'Old Ahmedabad', status: 'pending'
        })

        await dealerRequest.save()

        try {
            const logo = await getEmailLogo()
            
            await sendMail({
                to: companyEmail,
                subject: 'GreenCart Dealer Registration Request Received',
                html: getDealerStatusEmail(companyName, 'Request Received', '', logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Registration alert failed:', mailErr.message)
        }

        return res.status(201).json({ success: true, message: 'Request submitted successfully' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' })
        }

        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(401).json({ success: false, message: 'Incorrect credentials' })

        if (dealer.status === 'inactive') {
            return res.status(403).json({ success: false, message: 'Account deactivated' })
        }

        const isMatch = await bcrypt.compare(password, dealer.password)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Incorrect credentials' })

        if (dealer.twoFactorAuth) {
            return res.status(200).json({ 
                success: true, 
                message: '2FA required', 
                dealer: { _id: dealer._id, companyName: dealer.companyName, email: dealer.email, twoFactorAuth: true } 
            })
        }

        const token = jwt.sign({ id: dealer._id, role: 'dealer' }, process.env.JWT_SECRET, { expiresIn: '7d' })

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({ 
            success: true, 
            message: 'Logged in successfully', 
            dealer: { _id: dealer._id, companyName: dealer.companyName, email: dealer.email, twoFactorAuth: false } 
        })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const isAuth = async (req, res) => {
    try {
        const dealerId = req.body.userId
        const dealer = await Dealer.findById(dealerId)

        if (!dealer) {
            return res.json({ success: false, message: 'Dealer not found' })
        }

        res.json({ success: true, dealer })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

const logout = async (req, res) => {
    try {
        
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })
        res.clearCookie('adminToken', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        })
        res.json({ success: true, message: 'Logged out successfully' })
    } catch (error) {
        res.json({ success: false, message: error.message })
    }
}

const forgotPassword = async (req, res) => {
    try {
        const { email, gstNumber } = req.body

        if (!email || !gstNumber) {
            return res.status(400).json({ success: false, message: 'Email and GST number required' })
        }

        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        if (dealer.gstNumber !== gstNumber) {
            return res.status(401).json({ success: false, message: 'GST number mismatch' })
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        dealer.resetOTP = otp
        dealer.resetOTPExpiry = Date.now() + 10 * 60 * 1000
        await dealer.save()

        try {
            const logoPath = await getLogoPath()
            const logoAttachment = getLogoCIDAttachment(logoPath)
            const logoHTML = getLogoHTML(logoPath)

            await sendMail({
                to: dealer.email,
                subject: 'Password Reset OTP - GreenCart',
                html: getOTPEmail(dealer.companyName, otp, logoHTML, 'Password Reset'),
                attachments: logoAttachment ? [logoAttachment] : []
            })
        } catch (mailErr) {
            console.error('[Mail Error] Forgot password OTP failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'OTP sent to email' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body
        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        if (!dealer.resetOTP || dealer.resetOTP !== otp) {
            return res.status(401).json({ success: false, message: 'Invalid OTP' })
        }

        if (Date.now() > dealer.resetOTPExpiry) {
            return res.status(401).json({ success: false, message: 'OTP expired' })
        }

        return res.status(200).json({ success: true, message: 'OTP verified' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' })
        }

        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        if (!dealer.resetOTP || dealer.resetOTP !== otp) {
            return res.status(401).json({ success: false, message: 'Invalid OTP' })
        }

        if (Date.now() > dealer.resetOTPExpiry) {
            return res.status(401).json({ success: false, message: 'OTP expired' })
        }

        dealer.password = await bcrypt.hash(newPassword, 12)
        dealer.resetOTP = undefined
        dealer.resetOTPExpiry = undefined
        await dealer.save()

        return res.status(200).json({ success: true, message: 'Password reset successful' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const sendLoginOTP = async (req, res) => {
    try {
        const { email } = req.body
        if (!email) return res.status(400).json({ success: false, message: 'Email required' })

        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        if (!dealer.twoFactorAuth) {
            return res.status(400).json({ success: false, message: '2FA not enabled' })
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString()
        dealer.loginOTP = otp
        dealer.loginOTPExpiry = Date.now() + 10 * 60 * 1000
        await dealer.save()

        try {
            const logoPath = await getLogoPath()
            const logoAttachment = getLogoCIDAttachment(logoPath)
            const logoHTML = getLogoHTML(logoPath)

            await sendMail({
                to: email,
                subject: 'Login Verification OTP - GreenCart',
                html: getOTPEmail(dealer.companyName, otp, logoHTML, 'Login Verification'),
                attachments: logoAttachment ? [logoAttachment] : []
            })
        } catch (mailErr) {
            console.error('[Mail Error] Login OTP failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'OTP sent to email' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const verifyLoginOTP = async (req, res) => {
    try {
        const { email, otp } = req.body
        if (!email || !otp) return res.status(400).json({ success: false, message: 'Email and OTP required' })

        const dealer = await Dealer.findOne({ email })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        if (!dealer.loginOTP || dealer.loginOTP !== otp) {
            return res.status(401).json({ success: false, message: 'Invalid OTP' })
        }

        if (Date.now() > dealer.loginOTPExpiry) {
            return res.status(401).json({ success: false, message: 'OTP expired' })
        }

        dealer.loginOTP = undefined
        dealer.loginOTPExpiry = undefined
        await dealer.save()

        const token = jwt.sign({ id: dealer._id, role: 'dealer' }, process.env.JWT_SECRET, { expiresIn: '7d' })

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json({ 
            success: true, 
            message: 'OTP verified', 
            dealer: { _id: dealer._id, companyName: dealer.companyName, email: dealer.email } 
        })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const getDealerRequests = async (req, res) => {
    try {
        const requests = await DealerRequest.find().sort({ createdAt: -1 })
        return res.status(200).json({ success: true, requests })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const approveDealerRequest = async (req, res) => {
    try {
        const { requestId } = req.body
        const dealerRequest = await DealerRequest.findById(requestId)
        
        if (!dealerRequest) return res.status(404).json({ success: false, message: 'Request not found' })
        if (dealerRequest.status !== 'pending') return res.status(400).json({ success: false, message: 'Request already processed' })

        const dealer = new Dealer({
            companyName: dealerRequest.companyName,
            companyAddress: dealerRequest.companyAddress,
            gstNumber: dealerRequest.gstNumber,
            companyEmail: dealerRequest.companyEmail,
            companyPhone: dealerRequest.companyPhone,
            interestedCategories: dealerRequest.interestedCategories,
            email: dealerRequest.email,
            password: dealerRequest.password,
            serviceArea: dealerRequest.serviceArea || 'Old Ahmedabad'
        })

        await dealer.save()
        dealerRequest.status = 'approved'
        await dealerRequest.save()

        try {
            const logo = await getEmailLogo()

            await sendMail({
                to: dealerRequest.companyEmail,
                subject: 'Dealer Application Approved',
                html: getDealerStatusEmail(dealerRequest.companyName, 'Approved', '', logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Approval email failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'Dealer approved' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const rejectDealerRequest = async (req, res) => {
    try {
        const { requestId, reason } = req.body
        const dealerRequest = await DealerRequest.findById(requestId)

        if (!dealerRequest) return res.status(404).json({ success: false, message: 'Request not found' })
        if (dealerRequest.status !== 'pending') return res.status(400).json({ success: false, message: 'Request already processed' })

        dealerRequest.status = 'rejected'
        dealerRequest.rejectionReason = reason || 'Request rejected by admin'
        await dealerRequest.save()

        try {
            const logo = await getEmailLogo()

            await sendMail({
                to: dealerRequest.companyEmail,
                subject: 'Dealer Application Update',
                html: getDealerStatusEmail(dealerRequest.companyName, 'Rejected', reason, logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Rejection email failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'Dealer rejected' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const getAllDealers = async (req, res) => {
    try {
        const dealers = await Dealer.find().select('-password').sort({ createdAt: -1 })
        return res.status(200).json({ success: true, dealers })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const getDealerProfile = async (req, res) => {
    try {
        const { dealerId } = req.params
        const dealer = await Dealer.findById(dealerId).select('-password')
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })
        return res.status(200).json({ success: true, dealer })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const addDealerCategories = async (req, res) => {
    try {
        const { dealerId, categories, password } = req.body

        if (!dealerId || !categories || categories.length === 0 || !password) {
            return res.status(400).json({ success: false, message: 'Missing required fields' })
        }

        const dealer = await Dealer.findById(dealerId)
        if (!dealer) {
            return res.status(404).json({ success: false, message: 'Dealer not found' })
        }

        const isPasswordValid = await bcrypt.compare(password, dealer.password)
        if (!isPasswordValid) {
            return res.status(400).json({ success: false, message: 'Invalid password' })
        }

        const currentCategories = dealer.interestedCategories || []
        const newCategories = categories.filter(cat => !currentCategories.includes(cat))
        
        dealer.interestedCategories = [...currentCategories, ...newCategories]
        await dealer.save()

        res.status(200).json({ 
            success: true, 
            message: 'Categories added successfully',
            categories: dealer.interestedCategories
        })

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' })
    }
}

const getDealerProfilePage = async (req, res) => {
    try {
        const { dealerId } = req.body
        const dealer = await Dealer.findById(dealerId).select('-password')
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })
        return res.status(200).json({ success: true, dealer })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const changeDealerPassword = async (req, res) => {
    try {
        const { dealerId, currentPassword, newPassword } = req.body
        if (!currentPassword || !newPassword) return res.status(400).json({ success: false, message: 'All fields required' })

        const dealer = await Dealer.findById(dealerId)
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        const isMatch = await bcrypt.compare(currentPassword, dealer.password)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Current password incorrect' })

        dealer.password = await bcrypt.hash(newPassword, 12)
        await dealer.save()

        try {
            const logoPath = await getLogoPath()
            const logoHTML = getLogoHTML(logoPath)
            await sendMail({
                to: dealer.email,
                subject: 'Password Changed Successfully - GreenCart',
                html: getPasswordChangedEmail(dealer.companyName, logoHTML)
            })
        } catch (mailErr) {
            console.error('[Mail Error] Password change alert failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'Password updated' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const changeDealerEmail = async (req, res) => {
    try {
        const { dealerId, newEmail, password } = req.body
        if (!newEmail || !password) return res.status(400).json({ success: false, message: 'All fields required' })

        const dealer = await Dealer.findById(dealerId)
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        const isMatch = await bcrypt.compare(password, dealer.password)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password incorrect' })

        const existing = await Dealer.findOne({ $or: [{ email: newEmail }, { companyEmail: newEmail }] })
        if (existing && existing._id.toString() !== dealerId) return res.status(409).json({ success: false, message: 'Email in use' })

        dealer.email = newEmail
        dealer.companyEmail = newEmail
        await dealer.save()

        return res.status(200).json({ success: true, message: 'Email updated', dealer: { _id: dealer._id, email: dealer.email, companyName: dealer.companyName } })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const changeDealerPhone = async (req, res) => {
    try {
        const { dealerId, newPhone, password } = req.body
        if (!newPhone || !password) return res.status(400).json({ success: false, message: 'All fields required' })

        const dealer = await Dealer.findById(dealerId)
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        const isMatch = await bcrypt.compare(password, dealer.password)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password incorrect' })

        dealer.companyPhone = newPhone
        await dealer.save()

        return res.status(200).json({ success: true, message: 'Phone updated', dealer: { _id: dealer._id, companyPhone: dealer.companyPhone, companyName: dealer.companyName } })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const update2FA = async (req, res) => {
    try {
        const { dealerId, twoFactorAuth } = req.body
        if (!dealerId) return res.status(400).json({ success: false, message: 'Dealer ID required' })

        const dealer = await Dealer.findByIdAndUpdate(dealerId, { twoFactorAuth }, { new: true })
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        return res.status(200).json({ success: true, message: '2FA updated', twoFactorAuth: dealer.twoFactorAuth })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const requestDeleteAccount = async (req, res) => {
    try {
        const { dealerId, reason, password } = req.body
        if (!reason || !password) return res.status(400).json({ success: false, message: 'All fields required' })

        const dealer = await Dealer.findById(dealerId)
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' })

        const isMatch = await bcrypt.compare(password, dealer.password)
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password incorrect' })

        const existing = await DealerDeleteRequest.findOne({ dealerId, status: 'pending' })
        if (existing) return res.status(409).json({ success: false, message: 'Delete request pending' })

        await DealerDeleteRequest.create({ dealerId, companyName: dealer.companyName, companyEmail: dealer.companyEmail, reason })

        try {
            const logo = await getEmailLogo()

            await sendMail({
                to: dealer.companyEmail,
                subject: 'Dealer Account Deletion Request Received',
                html: getDealerStatusEmail(dealer.companyName, 'Deletion Request Received', '', logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Deletion request alert failed:', mailErr.message)
        }

        return res.status(202).json({ success: true, message: 'Request submitted' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const getDealerDeleteRequests = async (req, res) => {
    try {
        const requests = await DealerDeleteRequest.find().populate('dealerId').sort({ createdAt: -1 })
        return res.status(200).json({ success: true, requests })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const approveDeleteRequest = async (req, res) => {
    try {
        const { requestId } = req.body
        const deleteRequest = await DealerDeleteRequest.findById(requestId)
        
        if (!deleteRequest) return res.status(404).json({ success: false, message: 'Request not found' })
        if (deleteRequest.status !== 'pending') return res.status(400).json({ success: false, message: 'Request already processed' })

        await Dealer.findByIdAndDelete(deleteRequest.dealerId)
        deleteRequest.status = 'approved'
        await deleteRequest.save()

        try {
            const logo = await getEmailLogo()

            await sendMail({
                to: deleteRequest.companyEmail,
                subject: 'Dealer Account Deleted',
                html: getDealerStatusEmail(deleteRequest.companyName, 'Deleted', '', logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Deletion approval email failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'Account deleted' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const rejectDeleteRequest = async (req, res) => {
    try {
        const { requestId, reason } = req.body
        const deleteRequest = await DealerDeleteRequest.findById(requestId)

        if (!deleteRequest) return res.status(404).json({ success: false, message: 'Request not found' })
        if (deleteRequest.status !== 'pending') return res.status(400).json({ success: false, message: 'Request already processed' })

        deleteRequest.status = 'rejected'
        deleteRequest.rejectionReason = reason || 'Rejected by admin'
        await deleteRequest.save()

        try {
            const logo = await getEmailLogo()

            await sendMail({
                to: deleteRequest.companyEmail,
                subject: 'Account Deletion Request Update',
                html: getDealerStatusEmail(deleteRequest.companyName, 'Rejected', reason, logo.html),
                attachments: [logo.attachment]
            })
        } catch (mailErr) {
            console.error('[Mail Error] Deletion rejection email failed:', mailErr.message)
        }

        return res.status(200).json({ success: true, message: 'Request rejected' })
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message })
    }
}

const adminUpdateDealer = async (req, res) => {
    try {
        const { dealerId } = req.params;
        const { companyName, companyAddress, gstNumber, companyEmail, companyPhone, email, serviceArea, interestedCategories } = req.body;

        if (!companyName || !companyAddress || !gstNumber || !companyEmail || !companyPhone || !email || !interestedCategories || interestedCategories.length === 0) {
            return res.status(400).json({ success: false, message: 'All fields required' });
        }

        const dealer = await Dealer.findById(dealerId);
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' });

        if (email !== dealer.email) {
            const existing = await Dealer.findOne({ email });
            if (existing) return res.status(409).json({ success: false, message: 'Email in use' });
        }

        if (gstNumber !== dealer.gstNumber) {
            const existing = await Dealer.findOne({ gstNumber });
            if (existing) return res.status(409).json({ success: false, message: 'GST number in use' });
        }

        Object.assign(dealer, { companyName, companyAddress, gstNumber, companyEmail, companyPhone, email, serviceArea: serviceArea || dealer.serviceArea, interestedCategories });
        await dealer.save();

        return res.status(200).json({ success: true, message: 'Dealer updated', dealer });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

const adminToggleDealerStatus = async (req, res) => {
    try {
        const { dealerId } = req.params;
        const dealer = await Dealer.findById(dealerId);
        if (!dealer) return res.status(404).json({ success: false, message: 'Dealer not found' });

        dealer.status = dealer.status === 'active' ? 'inactive' : 'active';
        await dealer.save();

        return res.status(200).json({ success: true, message: `Dealer ${dealer.status}`, status: dealer.status });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

export { register, login, isAuth, logout, forgotPassword, verifyOTP, resetPassword, sendLoginOTP, verifyLoginOTP, getDealerRequests, approveDealerRequest, rejectDealerRequest, getAllDealers, getDealerProfile, getDealerProfilePage, changeDealerPassword, changeDealerEmail, changeDealerPhone, update2FA, requestDeleteAccount, getDealerDeleteRequests, approveDeleteRequest, rejectDeleteRequest, addDealerCategories, adminUpdateDealer, adminToggleDealerStatus }
