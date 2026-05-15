import Contact from '../models/Contact.js';
import { sendMail } from '../utils/sendMail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getTicketEmail } from '../utils/emailTemplates.js';

export const submitContactForm = async (req, res) => {
    const { name, email, message, userId } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    try {
        const date = new Date();
        const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
        const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
        const ticketId = `TICKET-${dateStr}-${randomStr}`;

        const contact = new Contact({
            userId: userId || null,
            name,
            email,
            message,
            ticketId,
            status: 'Pending'
        });

        await contact.save();

        const logoPath = await getLogoPath();
        const logoAttachment = getLogoCIDAttachment(logoPath);
        const logoHTML = getLogoHTML(logoPath);

        try {
            await sendMail({
                to: email,
                subject: `Query Received - Ticket ID: ${ticketId}`,
                html: getTicketEmail({ name, ticketId, type: 'Query', logoHTML }),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (mailError) {
            console.error('[Mail Error] User query ack failed:', mailError.message);
        }

        try {
            await sendMail({
                to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
                subject: `[ADMIN] New Contact Query - Ticket ID: ${ticketId}`,
                html: getTicketEmail({ isAdmin: true, name: 'Admin', ticketId, type: 'Query', message, logoHTML }),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (mailError) {
            console.error('[Mail Error] Admin query notification failed:', mailError.message);
        }

        res.status(200).json({ 
            success: true, 
            message: 'Your message has been sent successfully.',
            ticketId 
        });

    } catch (error) {
        res.status(500).json({ success: false, message: 'There was an error sending your message. Please try again later.' });
    }
};

export const getAllContactQueries = async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.status(200).json({ success: true, contacts });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const getContactQueryById = async (req, res) => {
    const { id } = req.params;

    try {
        const contact = await Contact.findById(id);
        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact query not found' });
        }

        res.status(200).json({ success: true, contact });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const updateContactStatus = async (req, res) => {
    const { id } = req.params;
    const { status, adminMessage } = req.body;

    if (!['Pending', 'In Process', 'Completed'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status value' });
    }

    try {
        const contact = await Contact.findById(id);
        if (!contact) {
            return res.status(404).json({ success: false, message: 'Contact query not found' });
        }

        if (contact.status === 'Completed') {
            return res.status(400).json({ success: false, message: 'Cannot update a completed query' });
        }

        contact.status = status;
        if (adminMessage) {
            contact.adminMessage = adminMessage;
        }
        await contact.save();

        const logoPath = await getLogoPath();
        const logoAttachment = getLogoCIDAttachment(logoPath);
        const logoHTML = getLogoHTML(logoPath);

        try {
            await sendMail({
                to: contact.email,
                subject: `${status === 'Completed' ? 'Query Resolved' : 'Query Status Update'} - Ticket ID: ${contact.ticketId}`,
                html: getTicketEmail({ 
                    name: contact.name, 
                    ticketId: contact.ticketId, 
                    type: 'Query', 
                    status, 
                    adminMessage, 
                    logoHTML 
                }),
                attachments: logoAttachment ? [logoAttachment] : []
            });
        } catch (mailError) {
            console.error('[Mail Error] Status update email failed:', mailError.message);
        }

        res.status(200).json({ success: true, message: 'Status updated and email sent' });

    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

export const trackContactQuery = async (req, res) => {
    try {
        const { ticketId } = req.body;

        if (!ticketId) {
            return res.json({ success: false, message: 'Ticket ID is required' });
        }

        const trimmedTicketId = ticketId.trim();
        const escapedTicketId = trimmedTicketId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        
        const contact = await Contact.findOne({ 
            ticketId: { $regex: new RegExp(`^${escapedTicketId}$`, 'i') }
        });

        if (!contact) {
            const contactsWithTicketId = await Contact.countDocuments({ ticketId: { $exists: true, $ne: null, $ne: '' } });
            
            return res.json({ 
                success: false, 
                message: `Contact query not found. Please check your Ticket ID. (${contactsWithTicketId} queries available)` 
            });
        }

        const contactData = {
            _id: contact._id,
            ticketId: contact.ticketId,
            name: contact.name,
            email: contact.email,
            message: contact.message,
            status: contact.status,
            adminMessage: contact.adminMessage,
            createdAt: contact.createdAt,
            updatedAt: contact.updatedAt,
            type: 'contact'
        };

        res.json({ success: true, query: contactData });
    } catch (error) {
        res.json({ success: false, message: 'Failed to track contact query: ' + error.message });
    }
};
