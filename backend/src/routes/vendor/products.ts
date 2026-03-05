import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Product from "../../models/Product";
import Vendor from "../../models/Vendor";
import { requireRoles } from "../../middleware/roleCheck";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const products = await Product.find({ vendorName: vendor.name });

        const mappedProducts = products.map(p => ({
            id: p._id,
            name: p.name,
            category: p.category,
            price: p.price,
            discount: p.originalPrice ? Math.round((1 - p.price / p.originalPrice) * 100) : 0,
            stock: p.stock,
            status: p.stock === 0 ? "Out of Stock" : p.stock < 20 ? "Low Stock" : "Active",
            image: p.image,
            images: p.images
        }));

        res.json(mappedProducts);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch vendor products" });
    }
});

// Create a new product (vendor only)
router.post("/", requireRoles(["vendor"]), async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const newProduct = await Product.create({
            ...req.body,
            vendorName: vendor.name,
            vendorId: vendor._id,
            status: req.body.stock > 0 ? "Active" : "Out of Stock"
        });
        res.status(201).json(newProduct);
    } catch (e) {
        res.status(500).json({ error: "Failed to create product" });
    }
});

// Update a product (vendor only)
router.put("/:id", requireRoles(["vendor"]), async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const updated = await Product.findByIdAndUpdate(req.params.id, {
            ...req.body,
            status: req.body.stock > 0 ? "Active" : "Out of Stock"
        }, { new: true });
        res.json(updated);
    } catch (e) {
        res.status(500).json({ error: "Failed to update product" });
    }
});

// Delete a product (vendor only)
router.delete("/:id", requireRoles(["vendor"]), async (req: Request, res: Response) => {
    try {
        await dbConnect();
        await Product.findByIdAndDelete(req.params.id);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: "Failed to delete product" });
    }
});

export default router;
