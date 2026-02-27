import QRCode from 'qrcode';
import { env } from '../config/env.js';

/**
 * Generate a QR code data URL for certificate verification
 */
export const generateQRCode = async (certificateId: string): Promise<string> => {
    const verificationUrl = `${env.frontendUrl}/verify/${certificateId}`;

    try {
        const qrCodeDataUrl = await QRCode.toDataURL(verificationUrl, {
            width: 200,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#ffffff',
            },
            errorCorrectionLevel: 'H',
        });

        return qrCodeDataUrl;
    } catch (error) {
        console.error('QR code generation error:', error);
        throw new Error('Failed to generate QR code');
    }
};

/**
 * Generate QR code as buffer for PDF embedding
 */
export const generateQRCodeBuffer = async (certificateId: string): Promise<Buffer> => {
    const verificationUrl = `${env.frontendUrl}/verify/${certificateId}`;

    try {
        const buffer = await QRCode.toBuffer(verificationUrl, {
            width: 150,
            margin: 1,
            errorCorrectionLevel: 'H',
        });

        return buffer;
    } catch (error) {
        console.error('QR code buffer generation error:', error);
        throw new Error('Failed to generate QR code buffer');
    }
};
