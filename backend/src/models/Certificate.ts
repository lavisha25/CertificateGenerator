import mongoose, { Document, Schema } from 'mongoose';

export interface ICertificate extends Document {
    certificateId: string;
    holder: {
        name: string;
        email: string;
    };
    course: string;
    organization: mongoose.Types.ObjectId;
    template: mongoose.Types.ObjectId;
    issueDate: Date;
    expiryDate?: Date;
    hash: string;
    qrCode: string;
    pdfUrl?: string;
    status: 'active' | 'revoked' | 'expired';
    issuedBy: mongoose.Types.ObjectId;
    revokedAt?: Date;
    revokedReason?: string;
    emailSent: boolean;
    emailSentAt?: Date;
    downloadCount: number;
    verificationCount: number;
    metadata?: Record<string, any>;
    createdAt: Date;
    updatedAt: Date;
}

const certificateSchema = new Schema<ICertificate>(
    {
        certificateId: {
            type: String,
            required: true,
            unique: true,
            uppercase: true,
            trim: true,
        },
        holder: {
            name: {
                type: String,
                required: true,
                trim: true,
            },
            email: {
                type: String,
                required: true,
                lowercase: true,
                trim: true,
            },
        },
        course: {
            type: String,
            required: true,
            trim: true,
        },
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
        },
        template: {
            type: Schema.Types.ObjectId,
            ref: 'CertificateTemplate',
            required: true,
        },
        issueDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        expiryDate: Date,
        hash: {
            type: String,
            required: true,
        },
        qrCode: {
            type: String,
            required: true,
        },
        pdfUrl: String,
        status: {
            type: String,
            enum: ['active', 'revoked', 'expired'],
            default: 'active',
        },
        issuedBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
        revokedAt: Date,
        revokedReason: String,
        emailSent: {
            type: Boolean,
            default: false,
        },
        emailSentAt: Date,
        downloadCount: {
            type: Number,
            default: 0,
        },
        verificationCount: {
            type: Number,
            default: 0,
        },
        metadata: {
            type: Schema.Types.Mixed,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for fast queries
certificateSchema.index({ certificateId: 1 });
certificateSchema.index({ 'holder.email': 1 });
certificateSchema.index({ organization: 1, status: 1 });
certificateSchema.index({ issuedBy: 1 });
certificateSchema.index({ createdAt: -1 });

export const Certificate = mongoose.model<ICertificate>('Certificate', certificateSchema);
