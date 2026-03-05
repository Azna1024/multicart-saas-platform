import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IOrder extends Document {
  order_id: string;
  customer_name: string;
  vendor_name: string;
  items: {
    product: string;
    quantity: number;
    price: number;
  }[];
  amount: number;
  payment_method: 'Stripe' | 'Razorpay' | 'COD';
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Refund Requested' | 'Refunded';
  date: Date;
}

const OrderSchema: Schema = new Schema({
  order_id: { type: String, required: true, unique: true },
  customer_name: String,
  vendor_name: String,
  items: [{
    product: String,
    quantity: Number,
    price: Number
  }],
  amount: Number,
  payment_method: { type: String, enum: ['Stripe', 'Razorpay', 'COD'] },
  status: { type: String, enum: ['Pending', 'Processing', 'Shipped', 'Delivered', 'Refund Requested', 'Refunded'], default: 'Pending' },
  date: { type: Date, default: Date.now }
});

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;