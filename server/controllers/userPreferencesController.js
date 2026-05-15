import User from '../models/User.js';
import UserPreferences from '../models/UserPreferences.js';
import UserDeleteRequest from '../models/UserDeleteRequest.js';
import bcrypt from 'bcryptjs';
import { sendMail } from '../utils/sendMail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getPasswordChangedEmail, getAccountDeletionEmail, getTicketEmail } from '../utils/emailTemplates.js';

export const getPreferences = async (req, res) => {
    try {
        const { userId } = req.body;
        let preferences = await UserPreferences.findOne({ userId });

        if (!preferences) {
            preferences = await UserPreferences.create({ userId });
        }

        return res.status(200).json({ success: true, preferences });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to fetch preferences' });
    }
};

export const updatePreferences = async (req, res) => {
    try {
        const { userId, emailDeliveryUpdates, emailPromotions, twoFactorAuth } = req.body;
        let preferences = await UserPreferences.findOne({ userId });

        if (!preferences) {
            preferences = await UserPreferences.create({ userId });
        }

        if (emailDeliveryUpdates !== undefined) preferences.emailDeliveryUpdates = emailDeliveryUpdates;
        if (emailPromotions !== undefined) preferences.emailPromotions = emailPromotions;
        if (twoFactorAuth !== undefined) preferences.twoFactorAuth = twoFactorAuth;

        await preferences.save();
        return res.status(200).json({ success: true, message: 'Preferences updated successfully', preferences });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to update preferences' });
    }
};

export const changePassword = async (req, res) => {
    try {
        const { userId, currentPassword, newPassword, confirmPassword } = req.body;

        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({ success: false, message: 'Passwords do not match' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Current password is incorrect' });

        user.password = await bcrypt.hash(newPassword, 12);
        await user.save();

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);
            
            await sendMail({
                to: user.email,
                subject: 'Password Changed Successfully - GreenCart',
                html: getPasswordChangedEmail(user.name, logoHTML),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (emailError) {
            console.error('[Mail Error] Password change alert failed:', emailError.message);
        }

        return res.status(200).json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to change password' });
    }
};

export const changeEmail = async (req, res) => {
    try {
        const { userId, newEmail, password } = req.body;

        if (!newEmail || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password is incorrect' });

        const existingUser = await User.findOne({ email: newEmail });
        if (existingUser) return res.status(409).json({ success: false, message: 'Email already in use' });

        user.email = newEmail;
        await user.save();

        return res.status(200).json({ success: true, message: 'Email changed successfully', user: { _id: user._id, email: user.email, name: user.name, phone: user.phone } });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to change email' });
    }
};

export const changePhone = async (req, res) => {
    try {
        const { userId, newPhone, password } = req.body;
        if (!newPhone || !password) return res.status(400).json({ success: false, message: 'Phone and password are required' });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password is incorrect' });

        user.phone = newPhone;
        await user.save();

        return res.status(200).json({ success: true, message: 'Phone changed successfully', user: { _id: user._id, email: user.email, phone: user.phone, name: user.name } });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to change phone' });
    }
};

export const deleteAccount = async (req, res) => {
    try {
        const { userId, password, reason } = req.body;
        if (!password || !reason) return res.status(400).json({ success: false, message: 'Password and reason are required' });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ success: false, message: 'Password is incorrect' });

        const userName = user.name;
        const userEmail = user.email;

        await User.findByIdAndDelete(userId);
        await UserPreferences.deleteMany({ userId });
        await UserDeleteRequest.deleteMany({ userId });

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);

            await sendMail({
                to: userEmail,
                subject: 'Account Deleted - GreenCart',
                html: getAccountDeletionEmail(userName, 'Approved', logoHTML),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (emailError) {
            console.error('[Mail Error] Account deletion email failed:', emailError.message);
        }

        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });

        return res.status(200).json({ success: true, message: 'Account deleted successfully' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to delete account' });
    }
};

export const raiseComplaint = async (req, res) => {
    try {
        const { userId, subject, message } = req.body;
        if (!subject || !message) return res.status(400).json({ success: false, message: 'Subject and message required' });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const logoPath = await getLogoPath();
        const logoAttachment = getLogoCIDAttachment(logoPath);
        const logoHTML = getLogoHTML(logoPath);

        try {
            await sendMail({
                to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
                subject: `[Support] ${subject}`,
                html: getTicketEmail({ isAdmin: true, name: 'Admin', ticketId: 'PREF-SUPP', type: 'Query', subject, message, logoHTML }),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (mailError) {
            console.error('[Mail Error] Complaint email failed:', mailError.message);
        }

        return res.status(200).json({ success: true, message: 'Complaint submitted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to submit complaint' });
    }
};

export const contactSupport = async (req, res) => {
    try {
        const { userId, subject, message } = req.body;
        if (!subject || !message) return res.status(400).json({ success: false, message: 'Subject and message required' });

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const logoPath = await getLogoPath();
        const logoAttachment = getLogoCIDAttachment(logoPath);
        const logoHTML = getLogoHTML(logoPath);

        try {
            await sendMail({
                to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
                subject: `[Inquiry] ${subject}`,
                html: getTicketEmail({ isAdmin: true, name: 'Admin', ticketId: 'PREF-INQ', type: 'Query', subject, message, logoHTML }),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (mailError) {
            console.error('[Mail Error] Support inquiry failed:', mailError.message);
        }

        return res.status(200).json({ success: true, message: 'Support request sent' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Failed to send request' });
    }
};

