import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST || 'smtp.gmail.com',
  port: process.env.MAIL_PORT || 465,
  secure: true,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

export const sendMail = async ({ to, subject, html, text, attachments, from }) => {
  const mailOptions = {
    from: from || `"GreenCart" <${process.env.MAIL_USER}>`,
    to,
    subject,
    html: html || undefined,
    text: text || undefined,
    attachments: attachments || []
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    return info;
  } catch (error) {
    console.error('[Mail Error]', error.message);
    throw new Error('Failed to send email notification');
  }
};

export default transporter;
