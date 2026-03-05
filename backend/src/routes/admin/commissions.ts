import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        // Fetch all orders to calculate commissions
        const orders = await Order.find().sort({ date: -1 });

        const mappedCommissions = orders.map(o => {
            // In a real app, commission rate might vary per vendor/order
            // For now we use 13% or whatever is in the order if saved
            const rate = 13;
            const commission = o.amount * (rate / 100);

            return {
                id: o.order_id,
                vendor: o.vendor_name || "Unknown Vendor",
                orderAmount: `$${o.amount.toFixed(2)}`,
                rate: `${rate}%`,
                commission: `$${commission.toFixed(2)}`,
                date: o.date ? o.date.toISOString().split("T")[0] : "N/A"
            };
        });

        const totalRev = orders.reduce((acc, o) => acc + o.amount, 0);
        const totalComm = totalRev * 0.13;

        const now = new Date();
        const thisMonth = orders.filter(o => o.date && o.date.getMonth() === now.getMonth() && o.date.getFullYear() === now.getFullYear());
        const monthRev = thisMonth.reduce((acc, o) => acc + o.amount, 0);
        const monthComm = monthRev * 0.13;

        res.json({
            stats: {
                totalRevenue: `$${(totalRev / 1000000).toFixed(1)}M`, // Simplified display
                totalCommission: `$${(totalComm / 1000).toFixed(0)}K`,
                avgRate: "13%",
                thisMonth: `$${(monthComm / 1000).toFixed(1)}K`
            },
            commissions: mappedCommissions
        });
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch commission data" });
    }
});

export default router;
