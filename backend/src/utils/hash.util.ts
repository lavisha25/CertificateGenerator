import crypto from 'crypto';

interface CertificateHashData {
    certificateId: string;
    holderName: string;
    holderEmail: string;
    course: string;
    organizationId: string;
    issueDate: string;
}

/**
 * Generate a SHA-256 hash from certificate data
 * This hash is used for tamper-proof verification
 */
export const generateCertificateHash = (data: CertificateHashData): string => {
    const hashString = [
        data.certificateId,
        data.holderName.toLowerCase().trim(),
        data.holderEmail.toLowerCase().trim(),
        data.course.toLowerCase().trim(),
        data.organizationId,
        data.issueDate,
    ].join('|');

    return crypto.createHash('sha256').update(hashString).digest('hex');
};

/**
 * Verify a certificate by recomputing the hash
 * Returns true if the hash matches
 */
export const verifyCertificateHash = (data: CertificateHashData, storedHash: string): boolean => {
    const computedHash = generateCertificateHash(data);
    return computedHash === storedHash;
};

/**
 * Generate a unique certificate ID
 * Format: CERT-YYYY-XXXXXX
 */
export const generateCertificateId = (): string => {
    const year = new Date().getFullYear();
    const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `CERT-${year}-${randomPart}`;
};

/**
 * Generate a random token
 */
export const generateToken = (length: number = 32): string => {
    return crypto.randomBytes(length).toString('hex');
};
