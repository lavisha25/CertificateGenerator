import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { verifyCertificate, getVerificationLogs, getVerificationStats } from '../services/verification.service.js';

/**
 * Verify certificate (PUBLIC endpoint)
 * POST /api/verify/:id
 */
export const verify = asyncHandler(async (req: Request, res: Response) => {
    const certificateId = req.params.id;

    const clientInfo = {
        ip: req.ip || req.socket.remoteAddress || 'unknown',
        userAgent: req.headers['user-agent'] || 'Unknown',
        referer: req.headers.referer,
    };

    const result = await verifyCertificate(certificateId, clientInfo);

    res.json({
        success: true,
        data: result,
    });
});

/**
 * Get verification logs (admin only)
 * GET /api/verify/logs
 */
export const getLogs = asyncHandler(async (req: Request, res: Response) => {
    const { certificateId, result, startDate, endDate, page = 1, limit = 20 } = req.query;

    const logs = await getVerificationLogs(
        {
            certificateId: certificateId as string,
            result: result as string,
            startDate: startDate ? new Date(startDate as string) : undefined,
            endDate: endDate ? new Date(endDate as string) : undefined,
        },
        Number(page),
        Number(limit)
    );

    res.json({
        success: true,
        data: logs,
    });
});

/**
 * Get verification statistics
 * GET /api/verify/stats
 */
export const getStats = asyncHandler(async (req: Request, res: Response) => {
    const { organizationId } = req.query;

    const stats = await getVerificationStats(organizationId as string);

    res.json({
        success: true,
        data: stats,
    });
});
