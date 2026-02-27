import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import { Certificate, User, Organization, VerificationLog, CertificateTemplate } from '../models/index.js';
import { getVerificationStats } from '../services/verification.service.js';

/**
 * Get dashboard analytics
 * GET /api/admin/analytics
 */
export const getAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
    const organizationId = req.user?.organization?.toString();

    const [
        totalCertificates,
        activeCertificates,
        revokedCertificates,
        totalTemplates,
        totalUsers,
        recentCertificates,
        verificationStats,
        dailyStats,
    ] = await Promise.all([
        Certificate.countDocuments(organizationId ? { organization: organizationId } : {}),
        Certificate.countDocuments(organizationId ? { organization: organizationId, status: 'active' } : { status: 'active' }),
        Certificate.countDocuments(organizationId ? { organization: organizationId, status: 'revoked' } : { status: 'revoked' }),
        CertificateTemplate.countDocuments(organizationId ? { organization: organizationId, isActive: true } : { isActive: true }),
        User.countDocuments(organizationId ? { organization: organizationId } : {}),
        Certificate.find(organizationId ? { organization: organizationId } : {})
            .sort({ createdAt: -1 })
            .limit(5)
            .populate('organization')
            .populate('issuedBy', 'name'),
        getVerificationStats(organizationId),
        getDailyStats(organizationId),
    ]);

    res.json({
        success: true,
        data: {
            overview: {
                totalCertificates,
                activeCertificates,
                revokedCertificates,
                totalTemplates,
                totalUsers,
            },
            verificationStats,
            recentCertificates,
            dailyStats,
        },
    });
});

/**
 * Get daily certificate issuance stats
 */
async function getDailyStats(organizationId?: string): Promise<any[]> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const match: any = { createdAt: { $gte: thirtyDaysAgo } };
    if (organizationId) {
        match.organization = organizationId;
    }

    const stats = await Certificate.aggregate([
        { $match: match },
        {
            $group: {
                _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                },
                count: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    return stats.map(s => ({ date: s._id, count: s.count }));
}

/**
 * Get all users (super admin only)
 * GET /api/admin/users
 */
export const getUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { page = 1, limit = 10, role, search } = req.query;

    const query: any = {};

    if (role) query.role = role;

    if (search) {
        query.$or = [
            { name: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
        ];
    }

    // If not super admin, limit to own organization
    if (req.user?.role !== 'super_admin' && req.user?.organization) {
        query.organization = req.user.organization;
    }

    const total = await User.countDocuments(query);
    const pages = Math.ceil(total / Number(limit));

    const users = await User.find(query)
        .populate('organization')
        .sort({ createdAt: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));

    res.json({
        success: true,
        data: { users, total, pages },
    });
});

/**
 * Update user status
 * PUT /api/admin/users/:id
 */
export const updateUser = asyncHandler(async (req: Request, res: Response) => {
    const { isActive, role } = req.body;

    const user = await User.findByIdAndUpdate(
        req.params.id,
        { isActive, role },
        { new: true }
    ).populate('organization');

    if (!user) {
        res.status(404).json({ success: false, message: 'User not found' });
        return;
    }

    res.json({
        success: true,
        message: 'User updated successfully',
        data: { user },
    });
});

/**
 * Get organizations (super admin only)
 * GET /api/admin/organizations
 */
export const getOrganizations = asyncHandler(async (req: Request, res: Response) => {
    const { page = 1, limit = 10 } = req.query;

    const total = await Organization.countDocuments();
    const pages = Math.ceil(total / Number(limit));

    const organizations = await Organization.find()
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 })
        .skip((Number(page) - 1) * Number(limit))
        .limit(Number(limit));

    // Get certificate counts for each organization
    const orgsWithCounts = await Promise.all(
        organizations.map(async (org) => {
            const certificateCount = await Certificate.countDocuments({ organization: org._id });
            return {
                ...org.toObject(),
                certificateCount,
            };
        })
    );

    res.json({
        success: true,
        data: { organizations: orgsWithCounts, total, pages },
    });
});

/**
 * Create organization (super admin only)
 * POST /api/admin/organizations
 */
export const createOrganization = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, slug, description, email, website, phone, address } = req.body;

    const organization = new Organization({
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        email,
        website,
        phone,
        address,
        createdBy: req.userId,
    });

    await organization.save();

    res.status(201).json({
        success: true,
        message: 'Organization created successfully',
        data: { organization },
    });
});
