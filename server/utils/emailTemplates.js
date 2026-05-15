
export const getWelcomeEmail = (name, logoHTML) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 28px; font-weight: bold;">Welcome to GreenCart!</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 24px;">Hello ${name},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Thank you for joining GreenCart! We're excited to have you as part of our community.
                </p>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Start exploring our fresh products and enjoy a seamless shopping experience.
                </p>
                <div style="text-align: center; margin: 35px 0;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}" 
                       style="background-color: #198754; color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px;">
                        Start Shopping
                    </a>
                </div>
            </div>
            <div style="background-color: #0f5132; padding: 25px; text-align: center;">
                <p style="color: white; margin: 0; font-size: 14px;">&copy; 2026 GreenCart. All rights reserved.</p>
            </div>
        </div>
    `;
};

export const getOTPEmail = (name, otp, logoHTML, action = "Password Reset") => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 28px; font-weight: bold;">${action}</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 24px;">Hello ${name},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    ${action === 'Password Reset' ? 'You requested to reset your password.' : 'A login attempt was made that requires verification.'} Use the OTP below to proceed:
                </p>
                <div style="background-color: #fff; border: 3px dashed #198754; padding: 25px; text-align: center; margin: 30px 0; border-radius: 10px;">
                    <h1 style="color: #198754; margin: 0; font-size: 42px; letter-spacing: 8px; font-weight: bold;">${otp}</h1>
                </div>
                <p style="font-size: 15px; color: #666; margin: 20px 0; line-height: 1.6;">
                    <strong>This OTP will expire in 10 minutes.</strong>
                </p>
            </div>
            <div style="background-color: #0f5132; padding: 25px; text-align: center;">
                <p style="color: white; margin: 0; font-size: 14px;">&copy; 2026 GreenCart. All rights reserved.</p>
            </div>
        </div>
    `;
};

export const getDealerStatusEmail = (companyName, status, reason = "", logoHTML = "") => {
    const isApproved = status === 'Approved';
    const isRejected = status === 'Rejected';
    const isDeleted = status === 'Deleted';
    const isRequest = status === 'Request Received';
    const isDeletionRequest = status === 'Deletion Request Received';
    
    let title = "Dealer Portal Update";
    let color = "#198754";
    let message = "";
    
    if (isApproved) {
        title = "Registration Approved";
        message = "Congratulations! Your dealer registration request has been approved. Your account is now active.";
    } else if (isRejected) {
        title = "Registration Rejected";
        color = "#dc3545";
        message = "Thank you for your interest. Unfortunately, your registration request was not approved at this time.";
    } else if (isDeleted) {
        title = "Account Deleted";
        color = "#dc3545";
        message = "Your account deletion request has been approved. Your account has been permanently removed.";
    } else if (isRequest) {
        title = "Request Received";
        message = "Thank you for registering. Your request is currently being reviewed by our team.";
    } else if (isDeletionRequest) {
        title = "Deletion Request Received";
        color = "#dc3545";
        message = "We have received your account deletion request. It is currently under review.";
    }

    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, ${color} 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 0; font-size: 28px; font-weight: bold;">GreenCart</h1>
                <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">${title}</p>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 22px;">Hello ${companyName},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">${message}</p>
                ${reason ? `
                <div style="background-color: #fff; border-left: 4px solid ${color}; padding: 15px; margin: 20px 0; border-radius: 4px;">
                    <p style="margin: 0; font-size: 14px; color: #666;"><strong>Note:</strong> ${reason}</p>
                </div>` : ''}
                ${isApproved ? `
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/dealer-login" 
                       style="background-color: #198754; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; font-weight: 600;">
                        Login to Portal
                    </a>
                </div>` : ''}
                <p style="font-size: 14px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
                    This is an automated message. Please do not reply.
                </p>
            </div>
        </div>
    `;
};

export const getNewsletterEmail = (logoHTML) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 28px; font-weight: bold;">Welcome to GreenCart!</h1>
                <p style="color: #d1fae5; margin: 10px 0 0 0; font-size: 16px;">Your Fresh Produce Destination</p>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 24px;">🎁 Exclusive Offers Just for You!</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Thank you for subscribing to our newsletter! Get ready to enjoy:
                </p>
                <div style="background-color: #fff; border-left: 4px solid #198754; padding: 20px; margin: 25px 0; border-radius: 8px;">
                    <ul style="margin: 0; padding-left: 20px; color: #333; line-height: 2;">
                        <li><strong>10% OFF</strong> on your first order</li>
                        <li><strong>Free Delivery</strong> on orders above ₹500</li>
                        <li><strong>Early Access</strong> to seasonal sales</li>
                        <li><strong>Weekly Deals</strong> on fresh produce</li>
                    </ul>
                </div>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Start shopping now and use code <strong style="color: #198754; background-color: #d1fae5; padding: 4px 12px; border-radius: 4px; font-size: 18px;">WELCOME10</strong> at checkout!
                </p>
                <div style="text-align: center; margin: 35px 0;">
                    <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/products" 
                       style="background-color: #198754; color: white; padding: 14px 35px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: 600; font-size: 16px;">
                        Shop Now
                    </a>
                </div>
            </div>
            <div style="background-color: #0f5132; padding: 25px; text-align: center;">
                <p style="color: white; margin: 0; font-size: 14px;">&copy; 2026 GreenCart. All rights reserved.</p>
            </div>
        </div>
    `;
};

export const getPasswordChangedEmail = (name, logoHTML) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 28px; font-weight: bold;">Password Updated</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 24px;">Hello ${name},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Your GreenCart account password was recently changed. If you performed this action, you can safely ignore this email.
                </p>
                <div style="background-color: #fff; border: 2px solid #198754; padding: 15px; text-align: center; margin: 25px 0; border-radius: 8px;">
                    <p style="color: #198754; margin: 0; font-weight: 600;">Security Alert: Your password has been successfully updated.</p>
                </div>
                <p style="font-size: 14px; color: #666; margin: 20px 0; line-height: 1.6;">
                    If you did not change your password, please contact our support team immediately to secure your account.
                </p>
            </div>
            <div style="background-color: #0f5132; padding: 25px; text-align: center;">
                <p style="color: white; margin: 0; font-size: 14px;">&copy; 2026 GreenCart. All rights reserved.</p>
            </div>
        </div>
    `;
};

export const getTicketEmail = ({ name, ticketId, type, status, subject, message, adminMessage, logoHTML, isAdmin = false }) => {
    const isComplaint = type?.toLowerCase().includes('complain');
    const label = isComplaint ? 'Complaint' : 'Query';
    const isResolved = status === 'Completed';
    const isInProcess = status === 'In Process';
    
    let title = `${label} Received`;
    let color = "#198754";
    let statusText = status || "Pending Review";

    if (isAdmin) {
        title = `New ${label}`;
    } else if (isResolved) {
        title = `${label} Resolved`;
        statusText = "RESOLVED";
    } else if (isInProcess) {
        title = "Status Update";
        color = "#ffc107";
        statusText = "IN PROCESS";
    }

    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, ${color} 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 26px; font-weight: bold;">${title}</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 22px;">Hello ${isAdmin ? 'Admin' : name},</h2>
                <p style="font-size: 16px; line-height: 1.6; color: #333; margin: 20px 0;">
                    ${isAdmin ? `A new ${label.toLowerCase()} has been submitted and requires attention.` : 
                      isResolved ? `We are pleased to inform you that your ${label.toLowerCase()} has been successfully resolved.` :
                      isInProcess ? `Your ${label.toLowerCase()} is now being actively reviewed by our team.` :
                      `Thank you for reaching out. We have received your ${label.toLowerCase()} and will get back to you soon.`}
                </p>
                
                <div style="background-color: #fff; border: 2px dashed ${color}; padding: 20px; text-align: center; margin: 25px 0; border-radius: 10px;">
                    <p style="color: #666; margin: 0 0 5px 0; font-size: 11px; text-transform: uppercase; font-weight: 600;">Ticket ID</p>
                    <h1 style="color: ${color}; margin: 0; font-size: 28px; letter-spacing: 1px; font-weight: bold; font-family: monospace;">${ticketId}</h1>
                    <p style="color: ${color}; margin: 10px 0 0 0; font-size: 13px; font-weight: 600;">Status: ${statusText}</p>
                </div>

                <div style="background-color: #f9f9f9; padding: 15px; border-radius: 8px; border: 1px solid #eee; margin-bottom: 20px;">
                    ${subject ? `<p style="margin: 0 0 8px 0; font-size: 14px; color: #333;"><strong>Subject:</strong> ${subject}</p>` : ''}
                    <p style="margin: 0; font-size: 14px; color: #333;"><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
                </div>

                ${message && isAdmin ? `
                <div style="background-color: #fff; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px;">
                    <p style="margin: 0 0 5px 0; font-size: 12px; color: #999; text-transform: uppercase;">User Message:</p>
                    <p style="margin: 0; font-size: 14px; color: #333; line-height: 1.5;">${message}</p>
                </div>` : ''}

                ${adminMessage && !isAdmin ? `
                <div style="background-color: #e7f3ff; border-left: 4px solid #0066cc; padding: 15px; margin: 20px 0; border-radius: 4px;">
                    <p style="margin: 0 0 5px 0; font-size: 12px; color: #0066cc; text-transform: uppercase;">Message from Support:</p>
                    <p style="margin: 0; font-size: 14px; color: #333; line-height: 1.5;">${adminMessage}</p>
                </div>` : ''}

                <p style="font-size: 14px; color: #666; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
                    ${isAdmin ? 'View this in the admin panel to take action.' : 'Please keep your Ticket ID for future reference.'}
                </p>
            </div>
            <div style="background-color: #0f5132; padding: 20px; text-align: center;">
                <p style="color: white; margin: 0; font-size: 13px;">&copy; 2026 GreenCart. All rights reserved.</p>
            </div>
        </div>
    `;
};

export const getFeedbackAdminEmail = (name, email, rating, text, orderId, logoHTML) => {
    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, #198754 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 26px; font-weight: bold;">New Feedback</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 22px;">Hello Admin,</h2>
                <p style="font-size: 16px; color: #333;">You have received new feedback from a user.</p>
                
                <div style="background-color: #fff; padding: 20px; border-radius: 10px; border: 1px solid #eee; margin: 20px 0;">
                    <p style="margin: 0 0 10px 0;"><strong>User:</strong> ${name} (${email})</p>
                    <p style="margin: 0 0 10px 0;"><strong>Order ID:</strong> ${orderId}</p>
                    <p style="margin: 0 0 15px 0;"><strong>Rating:</strong> <span style="color: #ffc107; font-size: 18px;">${'★'.repeat(rating)}${'☆'.repeat(5-rating)}</span> (${rating}/5)</p>
                    <div style="background-color: #f9f9f9; padding: 15px; border-radius: 6px; border-left: 4px solid #198754;">
                        <p style="margin: 0; font-style: italic; color: #555;">"${text}"</p>
                    </div>
                </div>
            </div>
        </div>
    `;
};

export const getAccountDeletionEmail = (name, status, logoHTML) => {
    const isApproved = status === 'Approved';
    const color = isApproved ? "#dc3545" : "#198754";
    const title = isApproved ? "Account Deleted" : "Deletion Request Received";

    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, ${color} 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 26px; font-weight: bold;">${title}</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 22px;">Hello ${name},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    ${isApproved ? 
                      'Your request to delete your GreenCart account has been approved and processed. Your account and personal data have been permanently removed from our system.' :
                      'We have received your request to delete your GreenCart account. This request is currently being reviewed by our administration team.'}
                </p>
                ${!isApproved ? `
                <div style="background-color: #fff; border-left: 4px solid #198754; padding: 15px; margin: 20px 0; border-radius: 4px;">
                    <p style="margin: 0; font-size: 14px; color: #666;"><strong>Note:</strong> Most requests are processed within 24-48 hours. You will receive another email once the process is complete.</p>
                </div>` : ''}
                <p style="font-size: 14px; color: #999; margin-top: 30px; text-align: center; border-top: 1px solid #eee; padding-top: 20px;">
                    If you did not request this, please contact our support team immediately.
                </p>
            </div>
        </div>
    `;
};

export const getProductStatusEmail = (dealerName, productName, status, reason, logoHTML) => {
    const isApproved = status === 'approved';
    const color = isApproved ? "#198754" : "#dc3545";
    const title = isApproved ? "Product Approved" : "Product Rejected";

    return `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #ffffff;">
            <div style="background: linear-gradient(180deg, ${color} 0%, #0f5132 100%); padding: 40px 30px; text-align: center;">
                <div style="background-color: #ffffff; padding: 20px 30px; margin: 0 auto 20px; border-radius: 16px; display: inline-block; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                    ${logoHTML}
                </div>
                <h1 style="color: white; margin: 10px 0 0 0; font-size: 26px; font-weight: bold;">${title}</h1>
            </div>
            <div style="padding: 40px 30px; background-color: #f8f9fa;">
                <h2 style="color: #0f5132; margin-top: 0; font-size: 22px;">Hello ${dealerName},</h2>
                <p style="font-size: 16px; line-height: 1.8; color: #333; margin: 20px 0;">
                    Your product "<strong>${productName}</strong>" has been <strong>${status}</strong> by the GreenCart administration team.
                </p>
                ${isApproved ? 
                  '<p style="color: #198754; font-weight: 600;">Your product is now live on the platform and visible to customers in your service area.</p>' :
                  `<div style="background-color: #fff1f0; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0; border-radius: 4px;">
                      <p style="margin: 0 0 5px 0; font-size: 14px; color: #dc3545; font-weight: bold;">Reason for Rejection:</p>
                      <p style="margin: 0; font-size: 14px; color: #333;">${reason || 'No specific reason provided.'}</p>
                   </div>
                   <p style="font-size: 14px; color: #666;">You can update the product details in your dashboard and resubmit for approval.</p>`
                }
            </div>
        </div>
    `;
};
