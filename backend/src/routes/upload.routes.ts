import { Router, Request, Response } from 'express';
import { authenticate, authorize, AuthRequest } from '../middleware/auth.middleware.js';
import { upload, uploadFile } from '../utils/upload.util.js';
import { asyncHandler } from '../middleware/error.middleware.js';

const router = Router();

// File upload requires authentication and issuer role
router.use(authenticate);
router.use(authorize('super_admin', 'issuer'));

/**
 * Upload single file
 * POST /api/upload
 */
router.post(
    '/',
    upload.single('file'),
    asyncHandler(async (req: Request, res: Response) => {
        const file = (req as any).file;

        if (!file) {
            res.status(400).json({ success: false, message: 'No file uploaded' });
            return;
        }

        const folder = req.body.folder || 'templates';
        const url = await uploadFile(file.path, folder);

        res.json({
            success: true,
            data: { url },
        });
    })
);

/**
 * Upload multiple files
 * POST /api/upload/multiple
 */
router.post(
    '/multiple',
    upload.array('files', 5),
    asyncHandler(async (req: Request, res: Response) => {
        const files = (req as any).files as Express.Multer.File[];

        if (!files || !files.length) {
            res.status(400).json({ success: false, message: 'No files uploaded' });
            return;
        }

        const folder = req.body.folder || 'templates';
        const urls = await Promise.all(files.map(f => uploadFile(f.path, folder)));

        res.json({
            success: true,
            data: { urls },
        });
    })
);

export default router;
