import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const orders = await Order.find().sort({ date: -1 });
    res.json(orders);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
});

router.patch("/", async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const { id, status } = req.body; // In Express, we use req.body directly
    const order = await Order.findByIdAndUpdate(id, { status }, { new: true });
    res.json(order);
  } catch (e) {
    res.status(500).json({ error: "Update failed" });
  }
});

export default router;