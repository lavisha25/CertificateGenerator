import { Certificate, VerificationLog } from '../models/index.js';
import { generateCertificateHash, verifyCertificateHash } from '../utils/hash.util.js';
import { createError } from '../middleware/error.middleware.js';

export interface VerificationResult {
    status: 'valid' | 'invalid' | 'tampered' | 'revoked' | 'expired' | 'not_found';
    certificate?: {
        certificateId: string;
        holderName: string;
        course: string;
        organizationName: string;
        issueDate: string;
        expiryDate?: string;
        qrCode: string;
    };
    message: string;
}

/**
 * Verify a certificate by ID
 * This is the CORE security function - hash is recomputed on server
 */
export const verifyCertificate = async (
    certificateId: string,
    clientInfo: { ip: string; userAgent: string; referer?: string }
): Promise<VerificationResult> => {
    const normalizedId = certificateId.toUpperCase().trim();

    // Find certificate
    const certificate = await Certificate.findOne({ certificateId: normalizedId })
        .populate('organization')
        .populate('template');

    let result: VerificationResult;

    if (!certificate) {
        result = {
            status: 'not_found',
            message: 'Certificate not found. Please check the certificate ID and try again.',
        };
    } else {
        // Get organization
        const organization = certificate.organization as any;

        // Check if revoked
        if (certificate.status === 'revoked') {
            result = {
                status: 'revoked',
                certificate: {
                    certificateId: certificate.certificateId,
                    holderName: certificate.holder.name,
                    course: certificate.course,
                    organizationName: organization.name,
                    issueDate: certificate.issueDate.toISOString(),
                    expiryDate: certificate.expiryDate?.toISOString(),
                    qrCode: certificate.qrCode,
                },
                message: `This certificate was revoked on ${certificate.revokedAt?.toLocaleDateString()}. Reason: ${certificate.revokedReason || 'Not specified'}`,
            };
        }
        // Check if expired
        else if (certificate.expiryDate && new Date() > new Date(certificate.expiryDate)) {
            result = {
                status: 'expired',
                certificate: {
                    certificateId: certificate.certificateId,
                    holderName: certificate.holder.name,
                    course: certificate.course,
                    organizationName: organization.name,
                    issueDate: certificate.issueDate.toISOString(),
                    expiryDate: certificate.expiryDate?.toISOString(),
                    qrCode: certificate.qrCode,
                },
                message: `This certificate expired on ${certificate.expiryDate.toLocaleDateString()}.`,
            };
        }
        // Verify hash integrity
        else {
            // Recompute hash from stored data
            const computedHash = generateCertificateHash({
                certificateId: certificate.certificateId,
                holderName: certificate.holder.name,
                holderEmail: certificate.holder.email,
                course: certificate.course,
                organizationId: organization._id.toString(),
                issueDate: certificate.issueDate.toISOString(),
            });

            const isValid = computedHash === certificate.hash;

            if (isValid) {
                result = {
                    status: 'valid',
                    certificate: {
                        certificateId: certificate.certificateId,
                        holderName: certificate.holder.name,
                        course: certificate.course,
                        organizationName: organization.name,
                        issueDate: certificate.issueDate.toISOString(),
                        expiryDate: certificate.expiryDate?.toISOString(),
                        qrCode: certificate.qrCode,
                    },
                    message: 'This certificate is authentic and valid.',
                };
            } else {
                result = {
                    status: 'tampered',
                    certificate: {
                        certificateId: certificate.certificateId,
                        holderName: certificate.holder.name,
                        course: certificate.course,
                        organizationName: organization.name,
                        issueDate: certificate.issueDate.toISOString(),
                        expiryDate: certificate.expiryDate?.toISOString(),
                        qrCode: certificate.qrCode,
                    },
                    message: 'WARNING: This certificate data has been tampered with. The stored information does not match our records.',
                };
            }
        }

        // Increment verification count
        await Certificate.updateOne(
            { _id: certificate._id },
            { $inc: { verificationCount: 1 } }
        );
    }

    // Log verification attempt
    await VerificationLog.create({
        certificateId: normalizedId,
        certificate: certificate?._id,
        verificationResult: result.status,
        ipAddress: clientInfo.ip,
        userAgent: clientInfo.userAgent,
        referer: clientInfo.referer,
        timestamp: new Date(),
    });

    return result;
};

/**
 * Get verification logs
 */
export const getVerificationLogs = async (
    filters: {
        certificateId?: string;
        result?: string;
        startDate?: Date;
        endDate?: Date;
    },
    page: number = 1,
    limit: number = 20
): Promise<{ logs: any[]; total: number; pages: number }> => {
    const query: any = {};

    if (filters.certificateId) {
        query.certificateId = filters.certificateId.toUpperCase();
    }

    if (filters.result) {
        query.verificationResult = filters.result;
    }

    if (filters.startDate || filters.endDate) {
        query.timestamp = {};
        if (filters.startDate) query.timestamp.$gte = filters.startDate;
        if (filters.endDate) query.timestamp.$lte = filters.endDate;
    }

    const total = await VerificationLog.countDocuments(query);
    const pages = Math.ceil(total / limit);

    const logs = await VerificationLog.find(query)
        .populate('certificate', 'holder.name course')
        .sort({ timestamp: -1 })
        .skip((page - 1) * limit)
        .limit(limit);

    return { logs, total, pages };
};

/**
 * Get verification statistics
 */
export const getVerificationStats = async (organizationId?: string): Promise<{
    total: number;
    valid: number;
    invalid: number;
    tampered: number;
    revoked: number;
    todayCount: number;
}> => {
    const baseMatch: any = {};

    if (organizationId) {
        // Get certificates for this organization
        const certificates = await Certificate.find({ organization: organizationId }).select('_id');
        const certIds = certificates.map(c => c._id);
        baseMatch.certificate = { $in: certIds };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [stats, todayStats] = await Promise.all([
        VerificationLog.aggregate([
            { $match: baseMatch },
            {
                $group: {
                    _id: '$verificationResult',
                    count: { $sum: 1 },
                },
            },
        ]),
        VerificationLog.countDocuments({
            ...baseMatch,
            timestamp: { $gte: today },
        }),
    ]);

    const result = {
        total: 0,
        valid: 0,
        invalid: 0,
        tampered: 0,
        revoked: 0,
        todayCount: todayStats,
    };

    stats.forEach((s: any) => {
        result.total += s.count;
        if (s._id === 'valid') result.valid = s.count;
        if (s._id === 'invalid' || s._id === 'not_found') result.invalid += s.count;
        if (s._id === 'tampered') result.tampered = s.count;
        if (s._id === 'revoked') result.revoked = s.count;
    });

    return result;
};
