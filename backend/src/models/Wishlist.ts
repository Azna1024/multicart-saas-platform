import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWishlistItem {
    productId: mongoose.Types.ObjectId;
    name: string;
    vendor: string;
    price: number;
    rating: number;
    image: string;
    category: string;
}

export interface IWishlist extends Document {
    customerId: string;
    items: IWishlistItem[];
}

const WishlistSchema: Schema = new Schema({
    customerId: { type: String, required: true, unique: true },
    items: [
        {
            productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
            name: String,
            vendor: String,
            price: Number,
            rating: Number,
            image: String,
            category: String,
        },
    ],
});

const Wishlist: Model<IWishlist> = mongoose.models.Wishlist || mongoose.model<IWishlist>('Wishlist', WishlistSchema);

export default Wishlist;
