import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    attachments?: Array<{
        filename: string;
        content: Buffer;
        contentType?: string;
    }>;
}

// Create transporter
const createTransporter = () => {
    if (!env.smtp.user || !env.smtp.pass) {
        console.log('ℹ️ Email not configured - emails will be skipped');
        return null;
    }

    return nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.port === 465,
        auth: {
            user: env.smtp.user,
            pass: env.smtp.pass,
        },
    });
};

/**
 * Send an email
 */
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
    const transporter = createTransporter();

    if (!transporter) {
        console.log('📧 Email skipped (not configured):', options.subject);
        return false;
    }

    try {
        await transporter.sendMail({
            from: `Certificate Verifier <${env.smtp.from}>`,
            to: options.to,
            subject: options.subject,
            html: options.html,
            attachments: options.attachments,
        });

        console.log('📧 Email sent successfully to:', options.to);
        return true;
    } catch (error) {
        console.error('❌ Email sending failed:', error);
        return false;
    }
};

/**
 * Send certificate email to holder
 */
export const sendCertificateEmail = async (
    recipientEmail: string,
    recipientName: string,
    certificateId: string,
    courseName: string,
    organizationName: string,
    pdfBuffer?: Buffer
): Promise<boolean> => {
    const verificationUrl = `${env.frontendUrl}/verify/${certificateId}`;

    const html = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
    .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
    .certificate-info { background: white; padding: 20px; border-radius: 8px; margin: 20px 0; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .btn { display: inline-block; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-decoration: none; border-radius: 25px; font-weight: 600; }
    .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
    h1 { margin: 0; font-size: 24px; }
    h2 { color: #667eea; margin-bottom: 10px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🎉 Congratulations!</h1>
      <p>Your certificate has been issued</p>
    </div>
    <div class="content">
      <p>Dear <strong>${recipientName}</strong>,</p>
      <p>We are pleased to inform you that your certificate has been successfully issued by <strong>${organizationName}</strong>.</p>
      
      <div class="certificate-info">
        <h2>Certificate Details</h2>
        <p><strong>Course/Event:</strong> ${courseName}</p>
        <p><strong>Certificate ID:</strong> ${certificateId}</p>
        <p><strong>Issued By:</strong> ${organizationName}</p>
      </div>
      
      <p>You can verify your certificate anytime using the link below:</p>
      <p style="text-align: center;">
        <a href="${verificationUrl}" class="btn">Verify Certificate</a>
      </p>
      
      ${pdfBuffer ? '<p>Your certificate is attached to this email as a PDF.</p>' : ''}
      
      <div class="footer">
        <p>This is an automated message from Certificate Verifier.</p>
        <p>Certificate ID: ${certificateId}</p>
      </div>
    </div>
  </div>
</body>
</html>
  `;

    const attachments = pdfBuffer ? [
        {
            filename: `${certificateId}.pdf`,
            content: pdfBuffer,
            contentType: 'application/pdf',
        },
    ] : undefined;

    return sendEmail({
        to: recipientEmail,
        subject: `🎓 Your Certificate for ${courseName} - ${organizationName}`,
        html,
        attachments,
    });
};
