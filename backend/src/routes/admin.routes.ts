import { Router } from 'express';
import {
    getAnalytics,
    getUsers,
    updateUser,
    getOrganizations,
    createOrganization,
} from '../controllers/admin.controller.js';
import { getLogs } from '../controllers/verification.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// All admin routes require authentication
router.use(authenticate);

// Analytics (issuer and admin)
router.get('/analytics', authorize('super_admin', 'issuer'), getAnalytics);

// Verification logs
router.get('/logs', authorize('super_admin', 'issuer'), getLogs);

// User management
router.get('/users', authorize('super_admin', 'issuer'), getUsers);
router.put('/users/:id', authorize('super_admin'), updateUser);

// Organization management (super admin only)
router.get('/organizations', authorize('super_admin'), getOrganizations);
router.post('/organizations', authorize('super_admin'), createOrganization);

export default router;
