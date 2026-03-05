import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Product from "../../models/Product";
import Vendor from "../../models/Vendor";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const products = await Product.find({ vendorName: vendor.name });

        const inventory = products.map(p => {
            const status = p.stock === 0 ? "Out of Stock" : p.stock < 20 ? "Low Stock" : "In Stock";
            return {
                id: p._id,
                name: p.name,
                sku: `SKU-${p._id.toString().substring(0, 6).toUpperCase()}`,
                stock: p.stock,
                sold: Math.floor(Math.random() * 500), // Mock sold data
                status
            };
        });

        res.json(inventory);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch inventory" });
    }
});

router.put("/:id", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { id } = req.params;
        const { stock } = req.body;

        await Product.findByIdAndUpdate(id, { stock, status: stock > 0 ? "Active" : "Out of Stock" });
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: "Failed to update stock" });
    }
});

export default router;
