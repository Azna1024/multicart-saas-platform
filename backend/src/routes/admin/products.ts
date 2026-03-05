import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Product from "../../models/Product";
import { requireRoles } from "../../middleware/roleCheck";

const router = Router();

// Get all products (admin can view all)
router.get("/", requireRoles(["admin"]), async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const products = await Product.find().sort({ name: 1 });
    res.json(products);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch products" });
  }
});

// Create a new product (admin only)
router.post("/", requireRoles(["admin"]), async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const newProduct = await Product.create(req.body);
    res.status(201).json(newProduct);
  } catch (e) {
    res.status(500).json({ error: "Failed to create product" });
  }
});

// Update a product (admin only)
router.put("/:id", requireRoles(["admin"]), async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const updated = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: "Failed to update product" });
  }
});

// Delete a product (admin only)
router.delete("/:id", requireRoles(["admin"]), async (req: Request, res: Response) => {
  try {
    await dbConnect();
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
  } catch (e) {
    res.status(500).json({ error: "Delete failed" });
  }
});

export default router;