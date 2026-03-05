import express, { Application, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
dotenv.config();

import { dbConnect } from "./src/lib/mongodb";
import Product from "./src/models/Product";

import adminDashboardRoute from "./src/routes/admin/dashboard";
import adminOrdersRoute from "./src/routes/admin/orders";
import adminProductsRoute from "./src/routes/admin/products";
import adminVendorsRoute from "./src/routes/admin/vendors";
import adminCommissionsRoute from "./src/routes/admin/commissions";
import adminSettingsRoute from "./src/routes/admin/settings";
import vendorDashboardRoute from "./src/routes/vendor/dashboard";
import vendorEarningsRoute from "./src/routes/vendor/earnings";
import vendorInventoryRoute from "./src/routes/vendor/inventory";
import vendorOrdersRoute from "./src/routes/vendor/orders";
import vendorProductsRoute from "./src/routes/vendor/products";
import customerOrdersRoute from "./src/routes/customer/orders";
import customerProductsRoute from "./src/routes/customer/products";
import customerCartRoute from "./src/routes/customer/cart";
import customerWishlistRoute from "./src/routes/customer/wishlist";
import authRoute from "./src/routes/auth";

const app: Application = express();

app.use(cors());
app.use(express.json());

app.use("/api/admin/dashboard", adminDashboardRoute);
app.use("/api/admin/vendors", adminVendorsRoute);
app.use("/api/admin/orders", adminOrdersRoute);
app.use("/api/admin/products", adminProductsRoute);
app.use("/api/admin/commissions", adminCommissionsRoute);
app.use("/api/admin/settings", adminSettingsRoute);
app.use("/api/vendor/dashboard", vendorDashboardRoute);
app.use("/api/vendor/earnings", vendorEarningsRoute);
app.use("/api/vendor/inventory", vendorInventoryRoute);
app.use("/api/vendor/orders", vendorOrdersRoute);
app.use("/api/vendor/products", vendorProductsRoute);
app.use("/api/customer/orders", customerOrdersRoute);
app.use("/api/customer/products", customerProductsRoute);
app.use("/api/customer/cart", customerCartRoute);
app.use("/api/customer/wishlist", customerWishlistRoute);
app.use("/api", authRoute);

app.get("/", (req: Request, res: Response) => {
  res.send("Backend is Running... 🚀");
});

const startServer = async () => {
  try {
    await dbConnect();
    console.log("Database connected successfully 🔌");

    // Auto-seed: Add Book & Makeup products if none exist in those categories
    const booksCount = await Product.countDocuments({ category: "Books" });
    const beautyCount = await Product.countDocuments({ category: "Beauty" });

    if (booksCount === 0) {
      await Product.insertMany([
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
        }
      ]);
      console.log("📚 Books products seeded!");
    }

    if (beautyCount === 0) {
      await Product.insertMany([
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
      ]);
      console.log("💄 Beauty/Makeup products seeded!");
    }

    // Auto-seed already performed above.
    // Ensure existing Book and Beauty products have an image if missing.
    try {
      const booksWithoutImg = await Product.updateMany(
        { category: 'Books', $or: [{ image: { $exists: false } }, { image: null }] },
        { $set: { image: '📚' } }
      );
      const beautyWithoutImg = await Product.updateMany(
        { category: 'Beauty', $or: [{ image: { $exists: false } }, { image: null }] },
        { $set: { image: '💄' } }
      );
      console.log(`Image fix: updated ${booksWithoutImg.modifiedCount} book(s) and ${beautyWithoutImg.modifiedCount} beauty product(s) with default images.`);
    } catch (e) {
      console.error('Error fixing product images:', e);
    }

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} ✅`);
    });
  } catch (error) {
    console.error("Connection failed:", error);
  }
};

startServer();