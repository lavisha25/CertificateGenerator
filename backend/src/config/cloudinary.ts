import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

export const configureCloudinary = (): boolean => {
    if (env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret) {
        cloudinary.config({
            cloud_name: env.cloudinary.cloudName,
            api_key: env.cloudinary.apiKey,
            api_secret: env.cloudinary.apiSecret,
        });
        console.log('✅ Cloudinary configured');
        return true;
    }
    console.log('ℹ️ Cloudinary not configured, using local storage');
    return false;
};

export const uploadToCloudinary = async (
    filePath: string,
    folder: string = 'certificates'
): Promise<string | null> => {
    try {
        const result = await cloudinary.uploader.upload(filePath, {
            folder: `certificate-verifier/${folder}`,
            resource_type: 'auto',
        });
        return result.secure_url;
    } catch (error) {
        console.error('Cloudinary upload error:', error);
        return null;
    }
};

export { cloudinary };
