import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Wishlist from "../../models/Wishlist";

const router = Router();

// Get wishlist (placeholder customer)
router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        let wishlist = await Wishlist.findOne({ customerId: "guest" });
        if (!wishlist) {
            wishlist = await Wishlist.create({ customerId: "guest", items: [] });
        }
        res.json(wishlist.items);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch wishlist" });
    }
});

// Add to wishlist
router.post("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { product } = req.body;
        const wishlist = await Wishlist.findOneAndUpdate(
            { customerId: "guest" },
            { $addToSet: { items: product } },
            { new: true, upsert: true }
        );
        res.json(wishlist.items);
    } catch (e) {
        res.status(500).json({ error: "Failed to add to wishlist" });
    }
});

// Remove from wishlist
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const wishlist = await Wishlist.findOneAndUpdate(
            { customerId: "guest" },
            { $pull: { items: { productId: req.params.id } } },
            { new: true }
        );
        res.json(wishlist.items);
    } catch (e) {
        res.status(500).json({ error: "Failed to remove from wishlist" });
    }
});

export default router;
