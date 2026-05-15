import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendMail } from '../utils/sendMail.js';
import { validateEmail } from '../utils/validateEmail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getWelcomeEmail, getOTPEmail } from '../utils/emailTemplates.js';

export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        if (name.trim().length < 2) {
            return res.status(400).json({ success: false, message: 'Name must be at least 2 characters' });
        }

        if (!validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email format' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 12);
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);
            
            await sendMail({
                to: email,
                subject: 'Welcome to GreenCart!',
                html: getWelcomeEmail(name, logoHTML),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (emailError) {
            console.error('[Email Error] Welcome email failed:', emailError.message);
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(201).json({ success: true, user: { _id: user._id, email: user.email, name: user.name, phone: user.phone } });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user || user.status === 'inactive') {
            const msg = !user ? 'Incorrect credentials' : 'Your account has been deactivated. Please contact support.';
            return res.status(user ? 403 : 401).json({ success: false, message: msg });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Incorrect credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({ success: true, user: { _id: user._id, email: user.email, name: user.name, phone: user.phone } });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
    }
};

export const isAuth = async (req, res) => {
    try {
        const { token } = req.cookies;
        if (!token) return res.status(200).json({ success: false, message: 'Not Authorized' });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");
        
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        return res.status(200).json({ success: true, user });
    } catch (error) {
        return res.status(200).json({ success: false, message: 'Session expired' });
    }
};

export const logout = async (req, res) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
    };
    res.clearCookie('token', cookieOptions);
    res.clearCookie('adminToken', cookieOptions);
    return res.status(200).json({ success: true, message: "Logged Out" });
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email || !validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email format' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'Email not registered' });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.resetOTP = otp;
        user.resetOTPExpiry = Date.now() + 10 * 60 * 1000;
        await user.save();

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);

            await sendMail({
                to: email,
                subject: 'Password Reset OTP - GreenCart',
                html: getOTPEmail(user.name, otp, logoHTML),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (emailError) {
            console.error('[Email Error] Forgot password OTP failed:', emailError.message);
        }

        return res.status(200).json({ success: true, message: 'OTP sent to your email' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to send OTP' });
    }
};

export const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });
        
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (!user.resetOTP || user.resetOTP !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid OTP' });
        }

        if (Date.now() > user.resetOTPExpiry) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        return res.status(200).json({ success: true, message: 'OTP verified successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Verification failed' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!newPassword || newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (!user.resetOTP || user.resetOTP !== otp) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        if (Date.now() > user.resetOTPExpiry) {
            return res.status(400).json({ success: false, message: 'OTP expired' });
        }

        user.password = await bcrypt.hash(newPassword, 12);
        user.resetOTP = undefined;
        user.resetOTPExpiry = undefined;
        await user.save();

        return res.status(200).json({ success: true, message: 'Password reset successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Password reset failed' });
    }
};

export const getAllUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        return res.status(200).json({ success: true, users });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
};

export const getUserById = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('-password');
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });
        return res.status(200).json({ success: true, user });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch user' });
    }
};

export const adminUpdateUser = async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        if (!name || !email || !validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'Valid name and email are required' });
        }

        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        if (email !== user.email) {
            const exists = await User.findOne({ email });
            if (exists) return res.status(409).json({ success: false, message: 'Email already in use' });
        }

        user.name = name;
        user.email = email;
        user.phone = phone || user.phone;
        await user.save();

        return res.status(200).json({ success: true, message: 'User updated successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Update failed' });
    }
};

export const adminToggleUserStatus = async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        user.status = user.status === 'active' ? 'inactive' : 'active';
        await user.save();

        return res.status(200).json({ 
            success: true, 
            message: `User ${user.status} successfully`, 
            status: user.status 
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Status toggle failed' });
    }
};

