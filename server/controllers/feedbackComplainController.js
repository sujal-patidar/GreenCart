import Complain from '../models/Complain.js';
import Feedback from '../models/Feedback.js';
import User from '../models/User.js';
import { sendMail } from '../utils/sendMail.js';
import { getLogoPath, getLogoCIDAttachment, getLogoHTML } from '../utils/emailLogo.js';
import { getTicketEmail, getFeedbackAdminEmail } from '../utils/emailTemplates.js';

export const raiseComplaint = async (req, res) => {
  const { userId, userName, userEmail, subject, message, orderId, productId } = req.body;

  if (!userId || !userName || !userEmail || !subject || !message || !orderId) {
    return res.status(400).json({ success: false, message: 'Missing required fields. Order ID is required for complaints.' });
  }

  try {
    
    if (productId) {
        const existing = await Complain.findOne({ user: userId, orderId, product: productId });
        if (existing) {
            return res.status(400).json({ success: false, message: 'You have already submitted a complaint for this item.' });
        }
    }

    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    const ticketId = `TICKET-${dateStr}-${randomStr}`;

    // Create complaint record
    const complain = new Complain({
      user: userId,
      userName,
      userEmail,
      subject,
      text: message,
      ticketId,
      orderId,
      product: productId,
      status: 'Pending'
    });

    await complain.save();

    const logoPath = await getLogoPath();
    const logoAttachment = getLogoCIDAttachment(logoPath);
    const logoHTML = getLogoHTML(logoPath);

    try {
      await sendMail({
        to: userEmail,
        subject: `Complaint Received - Ticket ID: ${ticketId}`,
        html: getTicketEmail({ name: userName, ticketId, type: 'Complaint', subject, logoHTML }),
        attachments: logoAttachment ? [logoAttachment] : []
      });
    } catch (mailError) {
      console.error('[Mail Error] User complaint ack failed:', mailError.message);
    }

    try {
      await sendMail({
        to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
        subject: `[ADMIN] New Complaint - Ticket ID: ${ticketId}`,
        html: getTicketEmail({ isAdmin: true, name: 'Admin', ticketId, type: 'Complaint', subject, message, logoHTML }),
        attachments: logoAttachment ? [logoAttachment] : []
      });
    } catch (mailError) {
      console.error('[Mail Error] Admin complaint notification failed:', mailError.message);
    }

    res.status(201).json({ 
      success: true, 
      message: 'Complaint submitted successfully',
      ticketId 
    });

  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateComplainStatus = async (req, res) => {
  const { id } = req.params;
  const { status, adminMessage } = req.body;

  if (!['Pending', 'In Process', 'Completed'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status value' });
  }

  try {
    const complain = await Complain.findById(id);
    if (!complain) {
      return res.status(404).json({ success: false, message: 'Complain not found' });
    }

    const user = await User.findById(complain.user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (complain.status === 'Completed') {
      return res.status(400).json({ success: false, message: 'Cannot update a completed complaint' });
    }

    complain.status = status;
    await complain.save();

    const logoPath = await getLogoPath();
    const logoAttachment = getLogoCIDAttachment(logoPath);
    const logoHTML = getLogoHTML(logoPath);

    try {
      await sendMail({
        to: user.email,
        subject: `${status === 'Completed' ? 'Complaint Resolved' : 'Complaint Status Update'} - Ticket ID: ${complain.ticketId}`,
        html: getTicketEmail({ 
          name: user.name || user.email, 
          ticketId: complain.ticketId, 
          type: 'Complaint', 
          status, 
          subject: complain.subject, 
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

export const getAllComplains = async (req, res) => {
  try {
    const complains = await Complain.find().populate({ path: 'orderId', populate: { path: 'items.product' } }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, complains });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getAllFeedbacks = async (req, res) => {
  try {
    const feedbacks = await Feedback.find().populate({ path: 'orderId', populate: { path: 'items.product' } }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, feedbacks });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const createFeedbackOrComplain = async (req, res) => {
  const { user: userId, product, type, text, rating, userName, orderId } = req.body;

  try {
    const model = type === 'Feedback' ? Feedback : type === 'Complain' ? Complain : null;
    if (!model) {
      return res.status(400).json({ success: false, message: 'Invalid type' });
    }
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const existing = await model.findOne({ user: userId, orderId, product });
    if (existing) {
      return res.status(400).json({ success: false, message: `You have already submitted a ${type.toLowerCase()} for this item in this order.` });
    }

    if (type === 'Feedback') {
      if (!rating || rating < 1 || rating > 5) {
        return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
      }

      const feedback = new Feedback({ user, product, rating, text, userName, orderId });
      await feedback.save();

      try {
        const logoPath = await getLogoPath();
        const logoAttachment = getLogoCIDAttachment(logoPath);
        const logoHTML = getLogoHTML(logoPath);

        await sendMail({
          to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
          subject: `New Feedback from ${userName}`,
          html: getFeedbackAdminEmail(userName, user.email, rating, text, orderId, logoHTML),
          attachments: logoAttachment ? [logoAttachment] : []
        });
      } catch (mailError) {
        console.error('[Mail Error] Admin feedback notification failed:', mailError.message);
      }

      return res.status(201).json({ success: true, message: 'Feedback submitted successfully' });

    } else {
      
      const date = new Date();
      const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
      const randomStr = Math.random().toString(36).substring(2, 7).toUpperCase();
      const ticketId = `TICKET-${dateStr}-${randomStr}`;

      const complain = new Complain({ user, product, text, userName, orderId, ticketId, subject: 'Order Complaint', userEmail: user.email, status: 'Pending' });
      await complain.save();

      const logoPath = await getLogoPath();
      const logoAttachment = getLogoCIDAttachment(logoPath);
      const logoHTML = getLogoHTML(logoPath);

      try {
        await sendMail({
          to: user.email,
          subject: `Complaint Received - Ticket ID: ${ticketId}`,
          html: getTicketEmail({ name: userName, ticketId, type: 'Complaint', subject: 'Order Complaint', logoHTML }),
          attachments: logoAttachment ? [logoAttachment] : []
        });
      } catch (mailError) {
        console.error('[Mail Error] User order complaint ack failed:', mailError.message);
      }

      try {
        await sendMail({
          to: process.env.ADMIN_EMAIL || process.env.MAIL_USER,
          subject: `[ADMIN] New Order Complaint - Ticket ID: ${ticketId}`,
          html: getTicketEmail({ isAdmin: true, name: 'Admin', ticketId, type: 'Complaint', subject: 'Order Complaint', message: text, logoHTML }),
          attachments: logoAttachment ? [logoAttachment] : []
        });
      } catch (mailError) {
        console.error('[Mail Error] Admin order complaint notification failed:', mailError.message);
      }

      return res.status(201).json({ success: true, message: 'Complain submitted successfully', ticketId });
    }

  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const checkFeedbackOrComplain = async (req, res) => {
  const { user, product, type, orderId } = req.query;

  if (!user || !product || !type || !orderId) {
    return res.status(400).json({ success: false, message: 'Missing required parameters.' });
  }

  try {
    const model = type === 'Feedback' ? Feedback : type === 'Complain' ? Complain : null;
    if (!model) return res.status(400).json({ success: false, message: 'Invalid type.' });

    const exists = await model.exists({ user, product, orderId });
    return res.json({ success: true, exists });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server Error' });
  }
};

export const getComplainById = async (req, res) => {
  const { id } = req.params;

  try {
    let item = await Complain.findById(id);
    let type = 'Complain';

    if (!item) {
      item = await Feedback.findById(id);
      type = 'Feedback';
    }

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.status(200).json({ success: true, complain: item, type });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const trackComplaint = async (req, res) => {
  try {
    const { ticketId } = req.body;

    if (!ticketId) {
      return res.json({ success: false, message: 'Ticket ID is required' });
    }

    const trimmedTicketId = ticketId.trim();
    const escapedTicketId = trimmedTicketId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    const complaint = await Complain.findOne({ 
      ticketId: { $regex: new RegExp(`^${escapedTicketId}$`, 'i') }
    });

    if (!complaint) {
      return res.json({ 
        success: false, 
        message: 'Complaint not found. Please check your Ticket ID.' 
      });
    }

    const complaintData = {
      _id: complaint._id,
      ticketId: complaint.ticketId,
      orderId: complaint.orderId,
      userName: complaint.userName,
      userEmail: complaint.userEmail,
      subject: complaint.subject,
      description: complaint.text,
      status: complaint.status,
      adminMessage: complaint.adminMessage,
      createdAt: complaint.createdAt,
      updatedAt: complaint.updatedAt
    };

    res.json({ success: true, complaint: complaintData });
  } catch (error) {
    res.json({ success: false, message: 'Failed to track complaint: ' + error.message });
  }
};
