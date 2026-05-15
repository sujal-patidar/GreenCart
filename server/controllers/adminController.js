import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const safeCompare = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
};

export const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const emailMatch = safeCompare(email, process.env.ADMIN_EMAIL);
        const passwordMatch = safeCompare(password, process.env.ADMIN_PASSWORD);

        if (emailMatch && passwordMatch) {
            const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '7d' });

            res.cookie('adminToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
                maxAge: 7 * 24 * 60 * 60 * 1000,
            });

            return res.status(200).json({ success: true, message: 'Logged In' });
        } else {
            return res.status(401).json({ success: false, message: 'Invalid Credentials' });
        }
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Login failed. Please try again.' });
    }
}

export const isAdminAuth = async (req, res) => {
    try {
        const { adminToken } = req.cookies;

        if (!adminToken) {
            return res.status(200).json({ success: false, message: 'Not Authorized' });
        }

        const tokenDecode = jwt.verify(adminToken, process.env.JWT_SECRET)

        if (tokenDecode.role === 'admin' || tokenDecode.email === process.env.ADMIN_EMAIL) {
            return res.status(200).json({ success: true });
        } else {
            return res.status(403).json({ success: false, message: 'Not Authorized' });
        }
    } catch (error) {
        return res.status(200).json({ success: false, message: 'Session expired' });
    }
}

export const adminLogout = async (req, res) => {
    try {
        const cookieOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        };
        
        res.clearCookie('adminToken', cookieOptions);
        res.clearCookie('token', cookieOptions);
        
        return res.status(200).json({ success: true, message: 'Logged Out' })
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Logout failed' });
    }
}

