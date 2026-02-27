import { Router } from 'express';
import { verify, getLogs, getStats } from '../controllers/verification.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// Public verification endpoint
router.post('/:id', verify);
router.get('/:id', verify); // Also support GET for QR code scanning

// Protected routes for viewing logs and stats
router.get('/logs', authenticate, authorize('super_admin', 'issuer'), getLogs);
router.get('/stats', authenticate, authorize('super_admin', 'issuer'), getStats);

export default router;
