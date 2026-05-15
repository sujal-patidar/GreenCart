import { sendMail } from '../utils/sendMail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import Subscriber from '../models/Subscriber.js';
import { validateEmail } from '../utils/validateEmail.js';
import { getNewsletterEmail } from '../utils/emailTemplates.js';

export const subscribeNewsletter = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !validateEmail(email)) {
            return res.status(400).json({ success: false, message: 'A valid email is required' });
        }

        const existingSubscriber = await Subscriber.findOne({ email });
        if (existingSubscriber) {
            return res.status(409).json({ success: false, message: 'You are already subscribed!' });
        }

        const newSubscriber = new Subscriber({ email });
        await newSubscriber.save();

        try {
            const logoPath = await getLogoPath();
            const logoAttachment = getLogoCIDAttachment(logoPath);
            const logoHTML = getLogoHTML(logoPath);

            await sendMail({
                to: email,
                subject: '🎉 Welcome to GreenCart - Exclusive Offers Inside!',
                html: getNewsletterEmail(logoHTML),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (emailError) {
            console.error('[Mail Error] Newsletter welcome failed:', emailError.message);
        }

        return res.status(201).json({ success: true, message: 'Subscribed successfully! Check your email for exclusive offers.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Subscription failed. Please try again.' });
    }
};

