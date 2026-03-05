import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICartItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    vendor: string;
    price: number;
    qty: number;
    image: string;
}

export interface ICart extends Document {
    customerId: string; // Using string for now since we don't have full auth context
    items: ICartItem[];
}

const CartSchema: Schema = new Schema({
    customerId: { type: String, required: true, unique: true },
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            name: String,
            vendor: String,
            price: Number,
            qty: { type: Number, default: 1 },
            image: String,
        },
    ],
});

const Cart: Model<ICart> = mongoose.models.Cart || mongoose.model<ICart>('Cart', CartSchema);

export default Cart;
