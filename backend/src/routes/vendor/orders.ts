import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";
import Vendor from "../../models/Vendor";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const orders = await Order.find({ vendor_name: vendor.name }).sort({ date: -1 });

        const formattedOrders = orders.map(o => ({
            id: o.order_id,
            realId: o._id,
            customer: o.customer_name,
            items: o.items ? o.items.length : 0,
            amount: `$${o.amount.toFixed(2)}`,
            status: o.status,
            date: o.date ? o.date.toISOString().split("T")[0] : new Date().toISOString().split("T")[0]
        }));

        res.json(formattedOrders);
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch vendor orders" });
    }
});

router.put("/:id/status", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { id } = req.params;
        const { status } = req.body;

        await Order.findByIdAndUpdate(id, { status });
        res.json({ success: true, status });
    } catch (e) {
        res.status(500).json({ error: "Failed to update order status" });
    }
});

export default router;
