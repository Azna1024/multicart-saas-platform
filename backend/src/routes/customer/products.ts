import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Product from "../../models/Product";

const router = Router();

// Get all products
router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const products = await Product.find({ status: "Active" }).sort({ name: 1 });
        res.json(products);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch products" });
    }
});

// Get single product by ID
router.get("/:id", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ error: "Product not found" });
        res.json(product);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch product details" });
    }
});

export default router;
