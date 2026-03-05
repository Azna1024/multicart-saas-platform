import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProduct extends Document {
  name: string;
  vendorName: string;
  vendorId: mongoose.Types.ObjectId;
  category: string;
  price: number;
  originalPrice?: number;
  stock: number;
  featured: boolean;
  status: 'Active' | 'Out of Stock' | 'Under Review';
  image?: string;
  images?: string[];
}

const ProductSchema: Schema = new Schema({
  name: { type: String, required: true },
  vendorName: String,
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' },
  category: String,
  price: Number,
  originalPrice: Number,
  stock: Number,
  featured: { type: Boolean, default: false },
  status: { type: String, enum: ['Active', 'Out of Stock', 'Under Review'], default: 'Active' },
  image: { type: String },
  images: [{ type: String }]
});

const Product: Model<IProduct> = mongoose.models.Product || mongoose.model<IProduct>('Product', ProductSchema);

export default Product;