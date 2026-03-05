import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";
import Vendor from "../../models/Vendor";
import Product from "../../models/Product";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  try {
    await dbConnect();
    const [vendors, products, orders, recentOrders] = await Promise.all([
      Vendor.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.find().sort({ date: -1 }).limit(5)
    ]);

    const revenueData = await Order.aggregate([
      { $match: { date: { $type: "date" } } },
      { $group: { _id: { $month: "$date" }, revenue: { $sum: "$amount" } } },
      { $sort: { "_id": 1 } }
    ]);

    const totalRevenue = revenueData.reduce((sum, d) => sum + d.revenue, 0);

    res.json({
      stats: {
        vendors,
        products,
        orders,
        totalOrders: orders, // Frontend expects totalOrders
        totalRevenue: totalRevenue // Frontend expects totalRevenue
      },
      recentOrders,
      revenueData: revenueData.map(d => ({
        month: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][d._id - 1] || `Month ${d._id}`,
        revenue: d.revenue
      }))
    });
  } catch (e) {
    console.error("Dashboard error:", e);
    res.status(500).json({ error: "Dashboard data fetch failed" });
  }
});

export default router;