import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import { dbConnect } from "./lib/mongodb";

// Check these paths! Ensure the folders are lowercase 'routes/admin'
import adminDashboardRoute from "./routes/admin/dashboard";
import adminVendorsRoute from "./routes/admin/vendors";
import adminOrdersRoute from "./routes/admin/orders";
import adminProductsRoute from "./routes/admin/products";
import vendorDashboardRoute from "./routes/vendor/dashboard";
import customerOrdersRoute from "./routes/customer/orders";
import customerProductsRoute from "./routes/customer/products";
import customerCartRoute from "./routes/customer/cart";
import customerWishlistRoute from "./routes/customer/wishlist";
import authRoute from "./routes/auth";

const app: Application = express();

// Middleware
app.use(cors()); // Allows your port 3500 to talk to 5000
app.use(express.json());

// API Endpoints

app.use("/api/admin/dashboard", adminDashboardRoute);
app.use("/api/admin/vendors", adminVendorsRoute);
app.use("/api/admin/orders", adminOrdersRoute);
app.use("/api/admin/products", adminProductsRoute);
app.use("/api/vendor/dashboard", vendorDashboardRoute);
app.use("/api/customer/orders", customerOrdersRoute);
app.use("/api/customer/products", customerProductsRoute);
app.use("/api/customer/cart", customerCartRoute);
app.use("/api/customer/wishlist", customerWishlistRoute);
app.use("/api", authRoute); // This will handle /api/register and /api/login

app.get("/", (req, res) => {
  res.send("Backend is Running... 🚀");
});

const startServer = async () => {
  try {
    await dbConnect();
    console.log("Database connected successfully 🔌");
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT} ✅`);
    });
  } catch (error) {
    console.error("Connection failed:", error);
  }
};

startServer();