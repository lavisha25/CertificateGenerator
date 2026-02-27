import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/database.js';
import { configureCloudinary } from './config/cloudinary.js';
import { createSuperAdmin } from './services/auth.service.js';

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDatabase();

        // Configure Cloudinary (optional)
        configureCloudinary();

        // Create super admin if not exists
        await createSuperAdmin();

        // Start server
        app.listen(env.port, () => {
            console.log(`🚀 Server running on http://localhost:${env.port}`);
            console.log(`📦 Environment: ${env.nodeEnv}`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
