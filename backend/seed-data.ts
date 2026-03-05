import mongoose from "mongoose";
import { dbConnect } from "./src/lib/mongodb";
import Product from "./src/models/Product";

const seedProducts = [
    {
        name: "The Midnight Library",
        description: "A novel about all the choices that go into a life well lived.",
        price: 15.99,
        originalPrice: 24.99,
        vendorId: new mongoose.Types.ObjectId(),
        vendorName: "Book Worms",
        category: "Books",
        stock: 50,
        status: "Active",
        rating: 4.8,
        reviews: 120,
        image: "📚",
        images: ["📚"]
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
    }
];

const seedDatabase = async () => {
    try {
        await dbConnect();
        console.log("Connected to MongoDB -> Seeding Books & Beauty Products...");

        await Product.insertMany(seedProducts);

        console.log("Successfully seeded new products!");
    } catch (error) {
        console.error("Error seeding products:", error);
    } finally {
        process.exit(0);
    }
};

seedDatabase();
