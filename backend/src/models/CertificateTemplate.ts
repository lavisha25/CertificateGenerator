import mongoose, { Document, Schema } from 'mongoose';

export interface IFieldPosition {
    x: number;
    y: number;
    fontSize: number;
    fontFamily: string;
    color: string;
    fontWeight: string;
    textAlign: 'left' | 'center' | 'right';
}

export interface ICertificateTemplate extends Document {
    name: string;
    organization: mongoose.Types.ObjectId;
    backgroundImage?: string;
    logo?: string;
    signature?: string;
    width: number;
    height: number;
    fieldPositions: {
        name: IFieldPosition;
        course: IFieldPosition;
        date: IFieldPosition;
        organization: IFieldPosition;
        certificateId: IFieldPosition;
    };
    isDefault: boolean;
    isActive: boolean;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const fieldPositionSchema = new Schema<IFieldPosition>(
    {
        x: { type: Number, required: true, default: 50 },
        y: { type: Number, required: true, default: 50 },
        fontSize: { type: Number, required: true, default: 24 },
        fontFamily: { type: String, default: 'Arial' },
        color: { type: String, default: '#000000' },
        fontWeight: { type: String, default: 'normal' },
        textAlign: { type: String, enum: ['left', 'center', 'right'], default: 'center' },
    },
    { _id: false }
);

const defaultFieldPosition: IFieldPosition = {
    x: 50,
    y: 50,
    fontSize: 24,
    fontFamily: 'Arial',
    color: '#000000',
    fontWeight: 'normal',
    textAlign: 'center',
};

const certificateTemplateSchema = new Schema<ICertificateTemplate>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        organization: {
            type: Schema.Types.ObjectId,
            ref: 'Organization',
            required: true,
        },
        backgroundImage: String,
        logo: String,
        signature: String,
        width: {
            type: Number,
            default: 1056, // A4 landscape at 96 DPI
        },
        height: {
            type: Number,
            default: 816,
        },
        fieldPositions: {
            name: { type: fieldPositionSchema, default: () => ({ ...defaultFieldPosition, y: 45, fontSize: 36, fontWeight: 'bold' }) },
            course: { type: fieldPositionSchema, default: () => ({ ...defaultFieldPosition, y: 55, fontSize: 28 }) },
            date: { type: fieldPositionSchema, default: () => ({ ...defaultFieldPosition, y: 70, fontSize: 18 }) },
            organization: { type: fieldPositionSchema, default: () => ({ ...defaultFieldPosition, y: 25, fontSize: 20 }) },
            certificateId: { type: fieldPositionSchema, default: () => ({ ...defaultFieldPosition, y: 85, fontSize: 12, color: '#666666' }) },
        },
        isDefault: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },
    },
    {
        timestamps: true,
    }
);

export const CertificateTemplate = mongoose.model<ICertificateTemplate>('CertificateTemplate', certificateTemplateSchema);
