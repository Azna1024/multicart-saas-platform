import { Router, Request, Response } from "express";
import { dbConnect } from "../lib/mongodb";
import User from "../models/User";
import Vendor from "../models/Vendor";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { name, email, password, role } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ success: false, message: "User already exists" });
        }

        const newUser = new User({ name, email, password, role });
        await newUser.save();

        // If role is vendor, also create a vendor record
        if (role === "vendor") {
            const newVendor = new Vendor({
                name,
                email,
                status: "Pending",
                products_count: 0,
                total_sales: 0,
                commission_rate: 12,
                joined_date: new Date()
            });
            await newVendor.save();
        }

        res.status(201).json({ success: true, message: "User registered successfully" });
    } catch (error) {
        console.error("Registration error:", error);
        res.status(500).json({ success: false, message: "Registration failed" });
    }
});

router.post("/login", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { email, password } = req.body;

        const user = await User.findOne({ email, password });
        if (!user) {
            return res.status(401).json({ success: false, message: "Invalid credentials" });
        }

        res.status(200).json({ success: true, user: { name: user.name, email: user.email, role: user.role } });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({ success: false, message: "Login failed" });
    }
});

export default router;
