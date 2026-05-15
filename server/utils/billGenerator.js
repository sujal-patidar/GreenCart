import PDFDocument from 'pdfkit';
import nodemailer from 'nodemailer';
import Order from '../models/Order.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { convertSvgToPng } from './convertLogo.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
    }
});

export const generateBillPDF = async (orderId) => {
    try {
        
        const order = await Order.findById(orderId)
            .populate('userId')
            .populate('items.product')
            .populate('address');

        if (!order) {
            throw new Error('Order not found');
        }

        const user = order.userId;
        const shippingAddress = order.address;

        const doc = new PDFDocument({
            size: 'A4',
            margins: { top: 30, bottom: 30, left: 30, right: 30 }
        });

        const chunks = [];
        doc.on('data', chunk => chunks.push(chunk));

        let currentY = 30;

        doc.rect(30, currentY, 280, 85)
            .fill('#FFFFFF');

        doc.rect(310, currentY, 255, 85)
            .fill('#198754');

        const logoPath = path.join(__dirname, '../assets/logo.png');
        if (!fs.existsSync(logoPath)) {
            await convertSvgToPng();
        }

        if (fs.existsSync(logoPath)) {
            try {
                
                doc.image(logoPath, 45, currentY + 15, { width: 230, height: 52 });
            } catch (err) {
                doc.fontSize(22)
                    .font('Helvetica-Bold')
                    .fillColor('#198754')
                    .text('GreenCart', 45, currentY + 20);
            }
        } else {
            doc.fontSize(22)
                .font('Helvetica-Bold')
                .fillColor('#198754')
                .text('GreenCart', 45, currentY + 20);
        }

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#888')
            .text('Fresh Groceries Delivered to Your Door', 45, currentY + 72);

        doc.fontSize(32)
            .font('Helvetica-Bold')
            .fillColor('#FFFFFF')
            .text('INVOICE', 320, currentY + 28, { align: 'center', width: 235 });

        currentY += 100;

        doc.roundedRect(30, currentY, 180, 75, 3)
            .fillAndStroke('#f8f9fa', '#dee2e6');

        doc.fontSize(9)
            .font('Helvetica-Bold')
            .fillColor('#198754')
            .text('BILL TO', 38, currentY + 8);

        doc.fontSize(9)
            .font('Helvetica-Bold')
            .fillColor('#000')
            .text(user.name, 38, currentY + 23, { width: 165 });

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#555')
            .text(user.email, 38, currentY + 36, { width: 165 });
        doc.text(`Phone: ${user.phone || 'N/A'}`, 38, currentY + 48, { width: 165 });

        doc.roundedRect(385, currentY, 180, 75, 3)
            .fillAndStroke('#f0f9f7', '#198754');

        doc.fontSize(9)
            .font('Helvetica-Bold')
            .fillColor('#198754')
            .text('INVOICE DETAILS', 393, currentY + 8);

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#333')
            .text('Invoice No:', 393, currentY + 23);
        doc.font('Helvetica-Bold')
            .text(`#${order._id.toString().slice(-8).toUpperCase()}`, 450, currentY + 23);

        doc.font('Helvetica')
            .text('Date:', 393, currentY + 36);
        doc.font('Helvetica-Bold')
            .text(new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }), 450, currentY + 36);

        doc.font('Helvetica')
            .text('Status:', 393, currentY + 49);
        
        const statusColor = order.orderStatus === 'delivered' ? '#198754' : order.orderStatus === 'cancelled' ? '#dc3545' : '#ffc107';
        doc.font('Helvetica-Bold')
            .fillColor(statusColor)
            .text(order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1), 450, currentY + 49);

        currentY += 85;

        doc.roundedRect(30, currentY, 535, 65, 3)
            .fillAndStroke('#f0f9f7', '#198754');

        doc.fontSize(9)
            .font('Helvetica-Bold')
            .fillColor('#198754')
            .text('SHIP TO', 38, currentY + 8);

        doc.fontSize(8)
            .font('Helvetica-Bold')
            .fillColor('#000')
            .text(`${shippingAddress.firstName} ${shippingAddress.lastName}`, 38, currentY + 23, { width: 250 });

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#333')
            .text(`${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.zipcode}, ${shippingAddress.country}`, 38, currentY + 36, { width: 350 });

        doc.text(`Phone: ${shippingAddress.phone}`, 400, currentY + 36, { width: 150 });

        currentY += 75;

        doc.fontSize(10)
            .font('Helvetica-Bold')
            .fillColor('#198754')
            .text('ORDER DETAILS', 30, currentY);

        currentY += 18;

        doc.rect(30, currentY, 535, 25)
            .fill('#198754');

        doc.fontSize(8)
            .font('Helvetica-Bold')
            .fillColor('#FFFFFF')
            .text('PRODUCT', 38, currentY + 9, { width: 280 })
            .text('QTY', 330, currentY + 9, { width: 40, align: 'center' })
            .text('PRICE', 390, currentY + 9, { width: 70, align: 'right' })
            .text('AMOUNT', 480, currentY + 9, { width: 75, align: 'right' });

        currentY += 25;

        let subtotal = 0;
        let rowIndex = 0;

        for (const item of order.items) {
            const product = item.product;
            if (!product) continue;

            const itemTotal = product.offerPrice * item.quantity;
            subtotal += itemTotal;

            const bgColor = rowIndex % 2 === 0 ? '#ffffff' : '#f8f9fa';
            doc.rect(30, currentY, 535, 22)
                .fill(bgColor);

            doc.fontSize(7)
                .font('Helvetica')
                .fillColor('#333')
                .text(product.name.substring(0, 50), 38, currentY + 7, { width: 280 });

            doc.font('Helvetica-Bold')
                .fillColor('#000')
                .text(item.quantity.toString(), 330, currentY + 7, { width: 40, align: 'center' });

            doc.font('Helvetica')
                .fillColor('#555')
                .text(`Rs ${product.offerPrice.toFixed(2)}`, 390, currentY + 7, { width: 70, align: 'right' });

            doc.font('Helvetica-Bold')
                .fillColor('#000')
                .text(`Rs ${itemTotal.toFixed(2)}`, 480, currentY + 7, { width: 75, align: 'right' });

            currentY += 22;
            rowIndex++;
        }

        currentY += 15;

        const summaryX = 370;

        doc.fontSize(8)
            .font('Helvetica')
            .fillColor('#555')
            .text('Subtotal:', summaryX, currentY, { width: 100, align: 'left' });
        
        doc.font('Helvetica-Bold')
            .fillColor('#000')
            .text(`Rs ${subtotal.toFixed(2)}`, summaryX + 100, currentY, { width: 85, align: 'right' });

        currentY += 16;

        const tax = Math.floor(subtotal * 0.02);
        doc.font('Helvetica')
            .fillColor('#555')
            .text('GST (2%):', summaryX, currentY, { width: 100, align: 'left' });
        
        doc.font('Helvetica-Bold')
            .fillColor('#000')
            .text(`Rs ${tax.toFixed(2)}`, summaryX + 100, currentY, { width: 85, align: 'right' });

        currentY += 20;

        doc.roundedRect(summaryX - 5, currentY - 5, 200, 28, 3)
            .fillAndStroke('#198754', '#198754');

        doc.fontSize(11)
            .font('Helvetica-Bold')
            .fillColor('#FFFFFF')
            .text('TOTAL AMOUNT:', summaryX + 3, currentY + 3, { width: 100, align: 'left' });

        doc.fontSize(12)
            .text(`Rs ${order.amount.toFixed(2)}`, summaryX + 100, currentY + 3, { width: 85, align: 'right' });

        currentY += 40;

        doc.roundedRect(30, currentY, 220, 35, 3)
            .fillAndStroke('#fff3cd', '#ffc107');

        doc.fontSize(8)
            .font('Helvetica-Bold')
            .fillColor('#856404')
            .text('PAYMENT INFORMATION', 38, currentY + 8);

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#333')
            .text(`Method: ${order.paymentType}`, 38, currentY + 20);

        const paymentStatusColor = order.isPaid ? '#198754' : '#dc3545';
        const paymentStatusText = order.isPaid ? 'Paid' : 'Pending';
        
        doc.text('Status: ', 130, currentY + 20);
        doc.font('Helvetica-Bold')
            .fillColor(paymentStatusColor)
            .text(paymentStatusText, 160, currentY + 20);

        currentY += 50;

        doc.rect(30, currentY, 535, 1.5)
            .fill('#198754');

        doc.fontSize(9)
            .font('Helvetica-Bold')
            .fillColor('#198754')
            .text('Thank you for shopping with GreenCart!', 30, currentY + 8, { align: 'center', width: 535 });

        doc.fontSize(7)
            .font('Helvetica')
            .fillColor('#888')
            .text('For support: support@greencart.com | www.greencart.com | +91 1800-123-4567', 30, currentY + 22, { align: 'center', width: 535 });

        doc.fontSize(6)
            .fillColor('#aaa')
            .text('This is a computer-generated invoice and does not require a signature.', 30, currentY + 34, { align: 'center', width: 535 });

        doc.end();

        return new Promise((resolve, reject) => {
            doc.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
            doc.on('error', (err) => {
                console.error('PDF generation error:', err);
                reject(err);
            });
        });
    } catch (error) {
        throw error;
    }
};

export const sendBillEmail = async (orderId, userEmail) => {
    try {
        const billPDF = await generateBillPDF(orderId);

        const orderIdString = orderId.toString();

        const logoPath = path.join(__dirname, '../assets/logo.png');

        if (!fs.existsSync(logoPath)) {
            await convertSvgToPng();
        }

        const logoExists = fs.existsSync(logoPath);

        const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your GreenCart Invoice</title>
    <style>
        body { margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f4; }
        .email-container { max-width: 600px; margin: 0 auto; background-color: #ffffff; }
        .header { background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center; }
        .logo-container { background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
        .header-title { color: #ffffff; margin: 10px 0 0 0; font-size: 28px; font-weight: bold; }
        .header-subtitle { color: #e8f5e9; margin: 5px 0 0 0; font-size: 14px; }
        .content { padding: 40px 30px; background-color: #ffffff; }
        .content-title { color: #198754; margin-top: 0; font-size: 24px; font-weight: 600; }
        .content-text { font-size: 16px; line-height: 1.8; color: #333333; margin: 20px 0; }
        .content-note { font-size: 14px; color: #666666; line-height: 1.6; margin: 20px 0; }
        .button { display: inline-block; background-color: #198754; color: #ffffff !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 16px; font-weight: 600; margin: 20px 0; }
        .button:hover { background-color: #0f5132; }
        .footer { background-color: #0f5132; padding: 30px 20px; text-align: center; }
        .footer-text { color: #ffffff; margin: 0; font-size: 14px; }
        .footer-subtext { color: #a0d4b4; margin: 5px 0 0 0; font-size: 12px; }
        @media only screen and (max-width: 600px) {
            .content { padding: 30px 20px; }
            .header { padding: 30px 20px; }
        }
    </style>
</head>
<body>
    <div class="email-container">
        <!-- Header -->
        <div class="header">
            <div class="logo-container">
                ${logoExists 
                    ? `<img src="cid:greencart-logo" alt="GreenCart" width="220" style="width:220px;height:auto;display:block;" />`
                    : `<div style="font-size: 36px; font-weight: bold; color: #198754;">GreenCart</div>`
                }
            </div>
            <h1 class="header-title">Invoice</h1>
            <p class="header-subtitle">Fresh Groceries Delivered to Your Door</p>
        </div>
        
        <!-- Content -->
        <div class="content">
            <h2 class="content-title">Thank You for Your Order!</h2>
            <p class="content-text">
                Your invoice is attached to this email. Please keep it for your records.
            </p>
            <p class="content-note">
                If you have any questions about your order, feel free to contact our support team at 
                <a href="mailto:support@greencart.com" style="color: #198754; text-decoration: none;">support@greencart.com</a>
            </p>
            <center>
                <a href="https://greencart.com/my-orders" class="button">View My Orders</a>
            </center>
        </div>
        
        <!-- Footer -->
        <div class="footer">
            <p class="footer-text">© 2026 GreenCart. All rights reserved.</p>
            <p class="footer-subtext">Fresh Groceries Delivered to Your Door</p>
        </div>
    </div>
</body>
</html>
        `;

        const attachments = [
            {
                filename: `GreenCart_Invoice_${orderIdString.slice(-8)}.pdf`,
                content: billPDF,
                contentType: 'application/pdf'
            }
        ];

        if (logoExists) {
            attachments.push({
                filename: 'greencart-logo.png',
                path: logoPath,
                cid: 'greencart-logo'  
            });
        }

        const mailOptions = {
            from: `"GreenCart" <${process.env.MAIL_USER}>`,
            to: userEmail,
            subject: 'Your GreenCart Invoice',
            html: htmlTemplate,
            attachments
        };

        await transporter.sendMail(mailOptions);
    } catch (error) {
        throw error;
    }
};
