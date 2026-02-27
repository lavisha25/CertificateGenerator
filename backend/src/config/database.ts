import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let mongoServer: MongoMemoryServer | null = null;

export const connectDatabase = async (): Promise<void> => {
    try {
        // First try to connect to the configured MongoDB URI
        await mongoose.connect(env.mongodbUri, {
            serverSelectionTimeoutMS: 5000, // 5 second timeout
        });
        console.log('✅ Connected to MongoDB');
    } catch (error) {
        console.log('⚠️ Local MongoDB not available, starting in-memory database...');

        // Fallback to in-memory MongoDB for development
        mongoServer = await MongoMemoryServer.create();
        const mongoUri = mongoServer.getUri();

        await mongoose.connect(mongoUri);
        console.log('✅ Connected to In-Memory MongoDB');
        console.log('   ⚠️ Note: Data will be lost when server restarts');
    }

    mongoose.connection.on('error', (error) => {
        console.error('❌ MongoDB connection error:', error);
    });

    mongoose.connection.on('disconnected', () => {
        console.log('⚠️ MongoDB disconnected');
    });
};

export const disconnectDatabase = async (): Promise<void> => {
    await mongoose.disconnect();
    if (mongoServer) {
        await mongoServer.stop();
    }
};
