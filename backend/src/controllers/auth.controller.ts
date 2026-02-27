import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import {
    registerUser,
    loginUser,
    refreshAccessToken,
    logoutUser,
    getUserById,
} from '../services/auth.service.js';

/**
 * Register new user
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, name, role, organizationName } = req.body;

    const { user, tokens } = await registerUser({
        email,
        password,
        name,
        role,
        organizationName,
    });

    res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
            },
            tokens,
        },
    });
});

/**
 * Login user
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    const { user, tokens } = await loginUser(email, password);

    res.json({
        success: true,
        message: 'Login successful',
        data: {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
                organization: user.organization,
            },
            tokens,
        },
    });
});

/**
 * Refresh token
 * POST /api/auth/refresh
 */
export const refresh = asyncHandler(async (req: Request, res: Response) => {
    const { refreshToken } = req.body;

    if (!refreshToken) {
        res.status(400).json({ message: 'Refresh token required' });
        return;
    }

    const tokens = await refreshAccessToken(refreshToken);

    res.json({
        success: true,
        data: { tokens },
    });
});

/**
 * Logout user
 * POST /api/auth/logout
 */
export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (req.userId) {
        await logoutUser(req.userId);
    }

    res.json({
        success: true,
        message: 'Logged out successfully',
    });
});

/**
 * Get current user
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req: AuthRequest, res: Response) => {
    const user = await getUserById(req.userId!);

    if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
    }

    res.json({
        success: true,
        data: {
            user: {
                id: user._id,
                email: user.email,
                name: user.name,
                role: user.role,
                organization: user.organization,
                avatar: user.avatar,
                createdAt: user.createdAt,
            },
        },
    });
});
