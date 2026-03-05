import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";
import Product from "../../models/Product";
import Vendor from "../../models/Vendor";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();

        // For now, we'll use a generic vendor or the first one found since we don't have auth yet
        const vendor = await Vendor.findOne();
        if (!vendor) {
            return res.status(404).json({ error: "No vendor found" });
        }

        const [productsCount, ordersCount, pendingOrdersCount] = await Promise.all([
            Product.countDocuments({ vendorId: vendor._id }),
            Order.countDocuments({ vendor_name: vendor.name }),
            Order.countDocuments({ vendor_name: vendor.name, status: "Pending" })
        ]);

        const salesData = await Order.aggregate([
            { $match: { vendor_name: vendor.name, date: { $type: "date" } } },
            { $group: { _id: { $month: "$date" }, sales: { $sum: "$amount" } } },
            { $sort: { "_id": 1 } }
        ]);

        res.json({
            stats: {
                totalProducts: productsCount,
                totalOrders: ordersCount,
                totalSales: vendor.total_sales,
                pendingOrders: pendingOrdersCount,
                netEarnings: vendor.total_sales * (1 - vendor.commission_rate / 100)
            },
            salesData: salesData.map(d => ({
                month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d._id - 1],
                sales: d.sales
            }))
        });
    } catch (e) {
        console.error("Vendor dashboard error:", e);
        res.status(500).json({ error: "Vendor dashboard data fetch failed" });
    }
});

export default router;
