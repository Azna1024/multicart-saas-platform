import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISettings extends Document {
    platformName: string;
    supportEmail: string;
    defaultCurrency: string;
    globalCommissionRate: number;
    minPayoutAmount: number;
    notifications: {
        newVendor: boolean;
        orderPlaced: boolean;
        refundRequested: boolean;
        lowStock: boolean;
    };
    payments: {
        stripe: boolean;
        razorpay: boolean;
    };
}

const SettingsSchema: Schema = new Schema({
    platformName: { type: String, default: 'MultiCart' },
    supportEmail: { type: String, default: 'support@multicart.com' },
    defaultCurrency: { type: String, default: 'USD' },
    globalCommissionRate: { type: Number, default: 13 },
    minPayoutAmount: { type: Number, default: 50 },
    notifications: {
        newVendor: { type: Boolean, default: true },
        orderPlaced: { type: Boolean, default: true },
        refundRequested: { type: Boolean, default: true },
        lowStock: { type: Boolean, default: true },
    },
    payments: {
        stripe: { type: Boolean, default: true },
        razorpay: { type: Boolean, default: false },
    },
}, { timestamps: true });

const Settings: Model<ISettings> = mongoose.models.Settings || mongoose.model<ISettings>('Settings', SettingsSchema);

export default Settings;
