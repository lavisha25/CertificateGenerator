import mongoose from 'mongoose';
import {
    Certificate,
    ICertificate,
    CertificateTemplate,
    Organization,
    VerificationLog,
} from '../models/index.js';
import {
    generateCertificateId,
    generateCertificateHash,
    generateQRCode,
    generateCertificatePDF,
    savePDFLocally,
    sendCertificateEmail,
} from '../utils/index.js';
import { createError } from '../middleware/error.middleware.js';

interface IssueCertificateData {
    holderName: string;
    holderEmail: string;
    course: string;
    templateId: string;
    issueDate?: Date;
    expiryDate?: Date;
    issuerId: string;
    sendEmail?: boolean;
    metadata?: Record<string, any>;
}

/**
 * Issue a new certificate
 */
export const issueCertificate = async (data: IssueCertificateData): Promise<ICertificate> => {
    const {
        holderName,
        holderEmail,
        course,
        templateId,
        issueDate = new Date(),
        expiryDate,
        issuerId,
        sendEmail = true,
        metadata,
    } = data;

    // Get template with organization
    const template = await CertificateTemplate.findById(templateId).populate('organization');
    if (!template) {
        throw createError('Template not found', 404);
    }

    const organization = template.organization as unknown as typeof Organization.prototype;

    // Generate unique certificate ID
    let certificateId = generateCertificateId();

    // Ensure uniqueness
    while (await Certificate.findOne({ certificateId })) {
        certificateId = generateCertificateId();
    }

    // Generate hash for tamper-proof verification
    const hash = generateCertificateHash({
        certificateId,
        holderName,
        holderEmail,
        course,
        organizationId: organization._id.toString(),
        issueDate: issueDate.toISOString(),
    });

    // Generate QR code
    const qrCode = await generateQRCode(certificateId);

    // Create certificate
    const certificate = new Certificate({
        certificateId,
        holder: {
            name: holderName,
            email: holderEmail,
        },
        course,
        organization: organization._id,
        template: template._id,
        issueDate,
        expiryDate,
        hash,
        qrCode,
        status: 'active',
        issuedBy: issuerId,
        metadata,
    });

    await certificate.save();

    // Generate PDF
    try {
        const pdfBuffer = await generateCertificatePDF({
            certificate,
            template,
            organization,
        });

        const pdfUrl = await savePDFLocally(pdfBuffer, certificateId);
        certificate.pdfUrl = pdfUrl;
        await certificate.save();

        // Send email with certificate
        if (sendEmail) {
            const emailSent = await sendCertificateEmail(
                holderEmail,
                holderName,
                certificateId,
                course,
                organization.name,
                pdfBuffer
            );

            if (emailSent) {
                certificate.emailSent = true;
                certificate.emailSentAt = new Date();
                await certificate.save();
            }
        }
    } catch (error) {
        console.error('PDF/Email error:', error);
        // Certificate is still created, just without PDF
    }

    return certificate.populate(['organization', 'template']);
};

/**
 * Get certificate by ID
 */
export const getCertificateById = async (certificateId: string): Promise<ICertificate | null> => {
    return Certificate.findOne({ certificateId: certificateId.toUpperCase() })
        .populate('organization')
        .populate('template')
        .populate('issuedBy', 'name email');
};

/**
 * Get certificates for a user (holder)
 */
export const getCertificatesForUser = async (
    email: string,
    page: number = 1,
    limit: number = 10,
    search?: string
): Promise<{ certificates: ICertificate[]; total: number; pages: number }> => {
    const query: any = { 'holder.email': email.toLowerCase() };

    if (search) {
        query.$or = [
            { course: { $regex: search, $options: 'i' } },
            { certificateId: { $regex: search, $options: 'i' } },
        ];
    }

    const total = await Certificate.countDocuments(query);
    const pages = Math.ceil(total / limit);

    const certificates = await Certificate.find(query)
        .populate('organization')
        .populate('template')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    return { certificates, total, pages };
};

/**
 * Get certificates issued by organization
 */
export const getCertificatesByOrganization = async (
    organizationId: string,
    page: number = 1,
    limit: number = 10,
    filters?: {
        status?: string;
        search?: string;
        startDate?: Date;
        endDate?: Date;
    }
): Promise<{ certificates: ICertificate[]; total: number; pages: number }> => {
    const query: any = { organization: organizationId };

    if (filters?.status) {
        query.status = filters.status;
    }

    if (filters?.search) {
        query.$or = [
            { 'holder.name': { $regex: filters.search, $options: 'i' } },
            { 'holder.email': { $regex: filters.search, $options: 'i' } },
            { course: { $regex: filters.search, $options: 'i' } },
            { certificateId: { $regex: filters.search, $options: 'i' } },
        ];
    }

    if (filters?.startDate || filters?.endDate) {
        query.issueDate = {};
        if (filters.startDate) query.issueDate.$gte = filters.startDate;
        if (filters.endDate) query.issueDate.$lte = filters.endDate;
    }

    const total = await Certificate.countDocuments(query);
    const pages = Math.ceil(total / limit);

    const certificates = await Certificate.find(query)
        .populate('organization')
        .populate('template')
        .populate('issuedBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    return { certificates, total, pages };
};

/**
 * Revoke a certificate
 */
export const revokeCertificate = async (
    certificateId: string,
    reason: string,
    revokerId: string
): Promise<ICertificate> => {
    const certificate = await Certificate.findOne({ certificateId: certificateId.toUpperCase() });

    if (!certificate) {
        throw createError('Certificate not found', 404);
    }

    if (certificate.status === 'revoked') {
        throw createError('Certificate is already revoked', 400);
    }

    certificate.status = 'revoked';
    certificate.revokedAt = new Date();
    certificate.revokedReason = reason;

    await certificate.save();

    return certificate.populate(['organization', 'template']);
};

/**
 * Reactivate a revoked certificate
 */
export const reactivateCertificate = async (certificateId: string): Promise<ICertificate> => {
    const certificate = await Certificate.findOne({ certificateId: certificateId.toUpperCase() });

    if (!certificate) {
        throw createError('Certificate not found', 404);
    }

    if (certificate.status !== 'revoked') {
        throw createError('Certificate is not revoked', 400);
    }

    certificate.status = 'active';
    certificate.revokedAt = undefined;
    certificate.revokedReason = undefined;

    await certificate.save();

    return certificate.populate(['organization', 'template']);
};

/**
 * Bulk issue certificates from CSV data
 */
export const bulkIssueCertificates = async (
    records: Array<{ name: string; email: string; course: string }>,
    templateId: string,
    issuerId: string,
    sendEmails: boolean = true
): Promise<{ success: number; failed: number; errors: string[] }> => {
    const results = {
        success: 0,
        failed: 0,
        errors: [] as string[],
    };

    for (const record of records) {
        try {
            await issueCertificate({
                holderName: record.name,
                holderEmail: record.email,
                course: record.course,
                templateId,
                issuerId,
                sendEmail: sendEmails,
            });
            results.success++;
        } catch (error: any) {
            results.failed++;
            results.errors.push(`${record.email}: ${error.message}`);
        }
    }

    return results;
};

/**
 * Update download count
 */
export const incrementDownloadCount = async (certificateId: string): Promise<void> => {
    await Certificate.updateOne(
        { certificateId: certificateId.toUpperCase() },
        { $inc: { downloadCount: 1 } }
    );
};
