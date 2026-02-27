import { CertificateTemplate, ICertificateTemplate } from '../models/index.js';
import { createError } from '../middleware/error.middleware.js';
import { uploadFile, deleteFile } from '../utils/index.js';

interface CreateTemplateData {
    name: string;
    organizationId: string;
    createdById: string;
    backgroundImage?: string;
    logo?: string;
    signature?: string;
    fieldPositions?: any;
}

/**
 * Create a new template
 */
export const createTemplate = async (data: CreateTemplateData): Promise<ICertificateTemplate> => {
    const template = new CertificateTemplate({
        name: data.name,
        organization: data.organizationId,
        createdBy: data.createdById,
        backgroundImage: data.backgroundImage,
        logo: data.logo,
        signature: data.signature,
        fieldPositions: data.fieldPositions,
    });

    await template.save();

    return template.populate('organization');
};

/**
 * Get templates for an organization
 */
export const getTemplatesByOrganization = async (
    organizationId: string,
    includeInactive: boolean = false
): Promise<ICertificateTemplate[]> => {
    const query: any = { organization: organizationId };

    if (!includeInactive) {
        query.isActive = true;
    }

    return CertificateTemplate.find(query)
        .populate('organization')
        .populate('createdBy', 'name email')
        .sort({ createdAt: -1 });
};

/**
 * Get template by ID
 */
export const getTemplateById = async (templateId: string): Promise<ICertificateTemplate | null> => {
    return CertificateTemplate.findById(templateId)
        .populate('organization')
        .populate('createdBy', 'name email');
};

/**
 * Update template
 */
export const updateTemplate = async (
    templateId: string,
    updates: Partial<{
        name: string;
        backgroundImage: string;
        logo: string;
        signature: string;
        fieldPositions: any;
        isActive: boolean;
    }>
): Promise<ICertificateTemplate> => {
    const template = await CertificateTemplate.findById(templateId);

    if (!template) {
        throw createError('Template not found', 404);
    }

    Object.assign(template, updates);
    await template.save();

    return template.populate(['organization', 'createdBy']);
};

/**
 * Delete template (soft delete)
 */
export const deleteTemplate = async (templateId: string): Promise<void> => {
    const template = await CertificateTemplate.findById(templateId);

    if (!template) {
        throw createError('Template not found', 404);
    }

    template.isActive = false;
    await template.save();
};

/**
 * Set default template
 */
export const setDefaultTemplate = async (
    templateId: string,
    organizationId: string
): Promise<ICertificateTemplate> => {
    // Unset current default
    await CertificateTemplate.updateMany(
        { organization: organizationId, isDefault: true },
        { isDefault: false }
    );

    // Set new default
    const template = await CertificateTemplate.findByIdAndUpdate(
        templateId,
        { isDefault: true },
        { new: true }
    );

    if (!template) {
        throw createError('Template not found', 404);
    }

    return template.populate('organization');
};
