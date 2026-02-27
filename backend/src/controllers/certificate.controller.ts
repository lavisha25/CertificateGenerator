import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import {
    issueCertificate,
    getCertificateById,
    getCertificatesForUser,
    getCertificatesByOrganization,
    revokeCertificate,
    reactivateCertificate,
    bulkIssueCertificates,
    incrementDownloadCount,
} from '../services/certificate.service.js';
import { parse } from 'csv-parse/sync';
import path from 'path';
import fs from 'fs';

/**
 * Issue new certificate
 * POST /api/certificates
 */
export const issue = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { holderName, holderEmail, course, templateId, issueDate, expiryDate, sendEmail, metadata } = req.body;

    const certificate = await issueCertificate({
        holderName,
        holderEmail,
        course,
        templateId,
        issueDate: issueDate ? new Date(issueDate) : undefined,
        expiryDate: expiryDate ? new Date(expiryDate) : undefined,
        issuerId: req.userId!,
        sendEmail,
        metadata,
    });

    res.status(201).json({
        success: true,
        message: 'Certificate issued successfully',
        data: { certificate },
    });
});

/**
 * Get certificate by ID
 * GET /api/certificates/:id
 */
export const getById = asyncHandler(async (req: Request, res: Response) => {
    const certificate = await getCertificateById(req.params.id);

    if (!certificate) {
        res.status(404).json({ success: false, message: 'Certificate not found' });
        return;
    }

    res.json({
        success: true,
        data: { certificate },
    });
});

/**
 * Get my certificates (for certificate holder)
 * GET /api/certificates/my
 */
export const getMyCertificates = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 10, search } = req.query;

    const result = await getCertificatesForUser(
        req.user!.email,
        Number(page),
        Number(limit),
        search as string
    );

    res.json({
        success: true,
        data: result,
    });
});

/**
 * Get organization certificates (for issuer/admin)
 * GET /api/certificates/organization
 */
export const getOrganizationCertificates = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 10, status, search, startDate, endDate } = req.query;

    if (!req.user?.organization) {
        res.status(400).json({ success: false, message: 'No organization associated' });
        return;
    }

    const result = await getCertificatesByOrganization(
        req.user.organization.toString(),
        Number(page),
        Number(limit),
        {
            status: status as string,
            search: search as string,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
        }
    );

    res.json({
        success: true,
        data: result,
    });
});

/**
 * Revoke certificate
 * POST /api/certificates/:id/revoke
 */
export const revoke = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { reason } = req.body;

    const certificate = await revokeCertificate(req.params.id, reason, req.userId!);

    res.json({
        success: true,
        message: 'Certificate revoked successfully',
        data: { certificate },
    });
});

/**
 * Reactivate certificate
 * POST /api/certificates/:id/reactivate
 */
export const reactivate = asyncHandler(async (req: AuthRequest, res: Response) => {
    const certificate = await reactivateCertificate(req.params.id);

    res.json({
        success: true,
        message: 'Certificate reactivated successfully',
        data: { certificate },
    });
});

/**
 * Bulk issue certificates from CSV
 * POST /api/certificates/bulk
 */
export const bulkIssue = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { templateId, sendEmails } = req.body;
    const file = (req as any).file;

    if (!file) {
        res.status(400).json({ success: false, message: 'CSV file required' });
        return;
    }

    // Parse CSV
    const csvContent = fs.readFileSync(file.path, 'utf-8');
    const records = parse(csvContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
    });

    // Clean up file
    fs.unlinkSync(file.path);

    if (!records.length) {
        res.status(400).json({ success: false, message: 'CSV file is empty' });
        return;
    }

    // Validate columns
    const requiredColumns = ['name', 'email', 'course'];
    const columns = Object.keys(records[0]);
    const missingColumns = requiredColumns.filter(c => !columns.includes(c));

    if (missingColumns.length) {
        res.status(400).json({
            success: false,
            message: `Missing required columns: ${missingColumns.join(', ')}`,
        });
        return;
    }

    const result = await bulkIssueCertificates(records, templateId, req.userId!, sendEmails !== false);

    res.json({
        success: true,
        message: `Bulk issue completed: ${result.success} success, ${result.failed} failed`,
        data: result,
    });
});

/**
 * Download certificate PDF
 * GET /api/certificates/:id/download
 */
export const download = asyncHandler(async (req: Request, res: Response) => {
    const certificate = await getCertificateById(req.params.id);

    if (!certificate) {
        res.status(404).json({ success: false, message: 'Certificate not found' });
        return;
    }

    if (!certificate.pdfUrl) {
        res.status(404).json({ success: false, message: 'PDF not available' });
        return;
    }

    // Increment download count
    await incrementDownloadCount(certificate.certificateId);

    // If local file
    if (certificate.pdfUrl.startsWith('/uploads')) {
        const filePath = path.join(process.cwd(), certificate.pdfUrl);

        if (!fs.existsSync(filePath)) {
            res.status(404).json({ success: false, message: 'PDF file not found' });
            return;
        }

        res.download(filePath, `${certificate.certificateId}.pdf`);
        return;
    }

    // For Cloudinary or external URLs
    res.redirect(certificate.pdfUrl);
});
