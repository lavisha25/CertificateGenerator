import jwt from 'jsonwebtoken';
import { User, IUser, Organization } from '../models/index.js';
import { env } from '../config/env.js';
import { createError } from '../middleware/error.middleware.js';

interface TokenPayload {
    userId: string;
    email: string;
    role: string;
}

interface AuthTokens {
    accessToken: string;
    refreshToken: string;
}

/**
 * Generate JWT tokens
 */
export const generateTokens = (user: IUser): AuthTokens => {
    const payload: TokenPayload = {
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
    };

    const accessToken = jwt.sign(payload, env.jwt.secret, {
        expiresIn: env.jwt.expiresIn,
    });

    const refreshToken = jwt.sign(payload, env.jwt.refreshSecret, {
        expiresIn: env.jwt.refreshExpiresIn,
    });

    return { accessToken, refreshToken };
};

/**
 * Register a new user
 */
export const registerUser = async (data: {
    email: string;
    password: string;
    name: string;
    role?: 'issuer' | 'user';
    organizationName?: string;
}): Promise<{ user: IUser; tokens: AuthTokens }> => {
    const { email, password, name, role = 'user', organizationName } = data;

    // Check if user exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw createError('Email already registered', 400);
    }

    // Create user
    const user = new User({
        email,
        password,
        name,
        role,
    });

    // If registering as issuer, create organization
    if (role === 'issuer' && organizationName) {
        const organization = new Organization({
            name: organizationName,
            slug: organizationName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            createdBy: user._id,
        });
        await organization.save();
        user.organization = organization._id;
    }

    await user.save();

    const tokens = generateTokens(user);

    // Save refresh token
    user.refreshToken = tokens.refreshToken;
    await user.save();

    return { user, tokens };
};

/**
 * Login user
 */
export const loginUser = async (
    email: string,
    password: string
): Promise<{ user: IUser; tokens: AuthTokens }> => {
    // Find user with password
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
        throw createError('Invalid email or password', 401);
    }

    if (!user.isActive) {
        throw createError('Account is deactivated', 401);
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw createError('Invalid email or password', 401);
    }

    const tokens = generateTokens(user);

    // Save refresh token
    user.refreshToken = tokens.refreshToken;
    await user.save();

    // Remove password from response
    user.password = undefined as any;

    return { user, tokens };
};

/**
 * Refresh access token
 */
export const refreshAccessToken = async (refreshToken: string): Promise<AuthTokens> => {
    try {
        const decoded = jwt.verify(refreshToken, env.jwt.refreshSecret) as TokenPayload;

        const user = await User.findById(decoded.userId).select('+refreshToken');

        if (!user || user.refreshToken !== refreshToken) {
            throw createError('Invalid refresh token', 401);
        }

        const tokens = generateTokens(user);

        // Update refresh token
        user.refreshToken = tokens.refreshToken;
        await user.save();

        return tokens;
    } catch (error) {
        throw createError('Invalid or expired refresh token', 401);
    }
};

/**
 * Logout user
 */
export const logoutUser = async (userId: string): Promise<void> => {
    await User.findByIdAndUpdate(userId, { refreshToken: null });
};

/**
 * Create super admin on first run
 */
export const createSuperAdmin = async (): Promise<void> => {
    const existingAdmin = await User.findOne({ role: 'super_admin' });

    if (!existingAdmin) {
        // Create default organization
        const defaultOrg = new Organization({
            name: 'Certificate Verifier',
            slug: 'certificate-verifier',
            createdBy: null as any,
        });

        const admin = new User({
            email: env.superAdmin.email,
            password: env.superAdmin.password,
            name: 'Super Admin',
            role: 'super_admin',
        });

        await admin.save();

        // Update organization with admin ID
        defaultOrg.createdBy = admin._id;
        await defaultOrg.save();

        admin.organization = defaultOrg._id;
        await admin.save();

        console.log('✅ Super admin created:', env.superAdmin.email);
    }
};

/**
 * Get user by ID
 */
export const getUserById = async (userId: string): Promise<IUser | null> => {
    return User.findById(userId).populate('organization');
};
