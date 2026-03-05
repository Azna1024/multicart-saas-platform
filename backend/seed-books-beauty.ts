import mongoose from "mongoose";
import * as dotenv from "dotenv";
import Product from "./src/models/Product";

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
    console.error("MONGODB_URI is undefined. Please set it in your .env file.");
    process.exit(1);
}

const seedProducts = [
    {
        name: "The Midnight Library",
        description: "A novel about all the choices that go into a life well lived.",
        price: 15.99,
        originalPrice: 24.99,
        vendorId: new mongoose.Types.ObjectId(), // Fake ID for now
        vendorName: "Book Worms",
        category: "Books",
        stock: 50,
        status: "Active",
        rating: 4.8,
        reviews: 120,
        image: "📚", // Placeholder emoji
        images: ["📚"]
    },
    {
        name: "Atomic Habits",
        description: "An Easy & Proven Way to Build Good Habits & Break Bad Ones.",
        price: 19.99,
        originalPrice: 27.99,
        vendorId: new mongoose.Types.ObjectId(),
        vendorName: "Knowledge Press",
        category: "Books",
        stock: 120,
        status: "Active",
        rating: 4.9,
        reviews: 350,
        image: "📘",
        images: ["📘"]
    },
    {
        name: "Luxury Matte Lipstick",
        description: "Long-lasting, hydrating matte lipstick in classic red.",
        price: 22.50,
        originalPrice: 30.00,
        vendorId: new mongoose.Types.ObjectId(),
        vendorName: "Glow & Glam",
        category: "Beauty",
        stock: 200,
        status: "Active",
        rating: 4.7,
        reviews: 85,
        image: "💄",
        images: ["💄"]
    },
    {
        name: "Radiant Skin Foundation",
        description: "Lightweight, sheer coverage liquid foundation for a glowing finish.",
        price: 35.00,
        originalPrice: 45.00,
        vendorId: new mongoose.Types.ObjectId(),
        vendorName: "Pure Beauty Co.",
        category: "Beauty",
        stock: 75,
        status: "Active",
        rating: 4.5,
        reviews: 210,
        image: "✨",
        images: ["✨"]
    }
];

const seedDatabase = async () => {
    try {
        await mongoose.connect(MONGODB_URI);
        console.log("Connected to MongoDB -> Seeding Books & Beauty Products...");

        // Insert new products
        await Product.insertMany(seedProducts);

        console.log("Successfully seeded new products!");
    } catch (error) {
        console.error("Error seeding products:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from MongoDB.");
        process.exit(0);
    }
};

seedDatabase();
