import { Router } from 'express';
import {
    issue,
    getById,
    getMyCertificates,
    getOrganizationCertificates,
    revoke,
    reactivate,
    bulkIssue,
    download,
} from '../controllers/certificate.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import multer from 'multer';

const router = Router();
const upload = multer({ dest: 'uploads/temp/' });

// Protected routes - require authentication
router.use(authenticate);

// User routes
router.get('/my', getMyCertificates);
router.get('/:id', getById);
router.get('/:id/download', download);

// Issuer/Admin routes
router.post('/', authorize('super_admin', 'issuer'), issue);
router.get('/', authorize('super_admin', 'issuer'), getOrganizationCertificates);
router.post('/bulk', authorize('super_admin', 'issuer'), upload.single('file'), bulkIssue);
router.post('/:id/revoke', authorize('super_admin', 'issuer'), revoke);
router.post('/:id/reactivate', authorize('super_admin', 'issuer'), reactivate);

export default router;
