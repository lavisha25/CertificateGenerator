import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { uploadToCloudinary } from '../config/cloudinary.js';
import { env } from '../config/env.js';

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
const templatesDir = path.join(uploadsDir, 'templates');

[uploadsDir, templatesDir].forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, templatesDir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    },
});

// File filter
const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
    }
};

// Multer upload middleware
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB limit
    },
});

/**
 * Upload file and return URL
 * Uses Cloudinary if configured, otherwise local storage
 */
export const uploadFile = async (filePath: string, folder: string = 'templates'): Promise<string> => {
    // Try Cloudinary first
    if (env.cloudinary.cloudName) {
        const cloudinaryUrl = await uploadToCloudinary(filePath, folder);
        if (cloudinaryUrl) {
            // Delete local file after successful Cloudinary upload
            fs.unlinkSync(filePath);
            return cloudinaryUrl;
        }
    }

    // Fallback to local storage - return relative URL
    const relativePath = filePath.replace(process.cwd(), '').replace(/\\/g, '/');
    return relativePath;
};

/**
 * Delete a file
 */
export const deleteFile = async (fileUrl: string): Promise<void> => {
    try {
        if (fileUrl.startsWith('/uploads')) {
            const filePath = path.join(process.cwd(), fileUrl);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        // For Cloudinary URLs, we'd need to extract public_id and delete
        // This is a simplified version
    } catch (error) {
        console.error('Error deleting file:', error);
    }
};
