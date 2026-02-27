import { Router } from 'express';
import {
    create,
    getAll,
    getById,
    update,
    remove,
    setDefault,
} from '../controllers/template.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

// All template routes require authentication and issuer/admin role
router.use(authenticate);
router.use(authorize('super_admin', 'issuer'));

router.post('/', create);
router.get('/', getAll);
router.get('/:id', getById);
router.put('/:id', update);
router.delete('/:id', remove);
router.post('/:id/default', setDefault);

export default router;
