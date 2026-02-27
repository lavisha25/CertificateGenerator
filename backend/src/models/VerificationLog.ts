import mongoose, { Document, Schema } from 'mongoose';

export interface IVerificationLog extends Document {
    certificateId: string;
    certificate?: mongoose.Types.ObjectId;
    verificationResult: 'valid' | 'invalid' | 'tampered' | 'revoked' | 'expired' | 'not_found';
    ipAddress: string;
    userAgent: string;
    referer?: string;
    country?: string;
    city?: string;
    timestamp: Date;
}

const verificationLogSchema = new Schema<IVerificationLog>(
    {
        certificateId: {
            type: String,
            required: true,
            uppercase: true,
            trim: true,
        },
        certificate: {
            type: Schema.Types.ObjectId,
            ref: 'Certificate',
        },
        verificationResult: {
            type: String,
            enum: ['valid', 'invalid', 'tampered', 'revoked', 'expired', 'not_found'],
            required: true,
        },
        ipAddress: {
            type: String,
            required: true,
        },
        userAgent: {
            type: String,
            default: 'Unknown',
        },
        referer: String,
        country: String,
        city: String,
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: false,
    }
);

// Indexes for analytics queries
verificationLogSchema.index({ certificateId: 1 });
verificationLogSchema.index({ timestamp: -1 });
verificationLogSchema.index({ verificationResult: 1 });
verificationLogSchema.index({ certificate: 1 });

export const VerificationLog = mongoose.model<IVerificationLog>('VerificationLog', verificationLogSchema);
