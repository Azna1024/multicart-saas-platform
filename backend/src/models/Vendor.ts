import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVendor extends Document {
  name: string;
  email: string;
  status: 'Active' | 'Pending' | 'Suspended';
  products_count: number;
  total_sales: number;
  commission_rate: number;
  joined_date: Date;
}

const VendorSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  status: { type: String, enum: ['Active', 'Pending', 'Suspended'], default: 'Pending' },
  products_count: { type: Number, default: 0 },
  total_sales: { type: Number, default: 0 },
  commission_rate: { type: Number, default: 12 },
  joined_date: { type: Date, default: Date.now }
});

const Vendor: Model<IVendor> = mongoose.models.Vendor || mongoose.model<IVendor>('Vendor', VendorSchema);

export default Vendor;