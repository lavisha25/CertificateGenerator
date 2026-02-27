import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/error.middleware.js';
import { AuthRequest } from '../middleware/auth.middleware.js';
import {
    createTemplate,
    getTemplatesByOrganization,
    getTemplateById,
    updateTemplate,
    deleteTemplate,
    setDefaultTemplate,
} from '../services/template.service.js';

/**
 * Create new template
 * POST /api/templates
 */
export const create = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, backgroundImage, logo, signature, fieldPositions } = req.body;

    if (!req.user?.organization) {
        res.status(400).json({ success: false, message: 'No organization associated' });
        return;
    }

    const template = await createTemplate({
        name,
        organizationId: req.user.organization.toString(),
        createdById: req.userId!,
        backgroundImage,
        logo,
        signature,
        fieldPositions,
    });

    res.status(201).json({
        success: true,
        message: 'Template created successfully',
        data: { template },
    });
});

/**
 * Get all templates for organization
 * GET /api/templates
 */
export const getAll = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { includeInactive } = req.query;

    if (!req.user?.organization) {
        res.status(400).json({ success: false, message: 'No organization associated' });
        return;
    }

    const templates = await getTemplatesByOrganization(
        req.user.organization.toString(),
        includeInactive === 'true'
    );

    res.json({
        success: true,
        data: { templates },
    });
});

/**
 * Get template by ID
 * GET /api/templates/:id
 */
export const getById = asyncHandler(async (req: Request, res: Response) => {
    const template = await getTemplateById(req.params.id);

    if (!template) {
        res.status(404).json({ success: false, message: 'Template not found' });
        return;
    }

    res.json({
        success: true,
        data: { template },
    });
});

/**
 * Update template
 * PUT /api/templates/:id
 */
export const update = asyncHandler(async (req: AuthRequest, res: Response) => {
    const { name, backgroundImage, logo, signature, fieldPositions, isActive } = req.body;

    const template = await updateTemplate(req.params.id, {
        name,
        backgroundImage,
        logo,
        signature,
        fieldPositions,
        isActive,
    });

    res.json({
        success: true,
        message: 'Template updated successfully',
        data: { template },
    });
});

/**
 * Delete template
 * DELETE /api/templates/:id
 */
export const remove = asyncHandler(async (req: Request, res: Response) => {
    await deleteTemplate(req.params.id);

    res.json({
        success: true,
        message: 'Template deleted successfully',
    });
});

/**
 * Set default template
 * POST /api/templates/:id/default
 */
export const setDefault = asyncHandler(async (req: AuthRequest, res: Response) => {
    if (!req.user?.organization) {
        res.status(400).json({ success: false, message: 'No organization associated' });
        return;
    }

    const template = await setDefaultTemplate(req.params.id, req.user.organization.toString());

    res.json({
        success: true,
        message: 'Default template updated',
        data: { template },
    });
});
