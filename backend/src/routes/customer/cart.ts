import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Cart from "../../models/Cart";

const router = Router();

// Get cart (placeholder customer)
router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        let cart = await Cart.findOne({ customerId: "guest" });
        if (!cart) {
            cart = await Cart.create({ customerId: "guest", items: [] });
        }
        res.json(cart.items);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch cart" });
    }
});

// Add/Update cart item
router.post("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { item } = req.body;
        const cart = await Cart.findOne({ customerId: "guest" });
        if (!cart) {
            await Cart.create({ customerId: "guest", items: [item] });
        } else {
            const existingItem = cart.items.find(i => i.productId.toString() === item.productId);
            if (existingItem) {
                existingItem.qty += item.qty || 1;
            } else {
                cart.items.push(item);
            }
            await cart.save();
        }
        const updatedCart = await Cart.findOne({ customerId: "guest" });
        res.json(updatedCart?.items || []);
    } catch (e) {
        res.status(500).json({ error: "Failed to update cart" });
    }
});

// Remove from cart
router.delete("/:id", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const cart = await Cart.findOneAndUpdate(
            { customerId: "guest" },
            { $pull: { items: { productId: req.params.id } } },
            { new: true }
        );
        res.json(cart?.items || []);
    } catch (e) {
        res.status(500).json({ error: "Failed to remove from cart" });
    }
});

export default router;
