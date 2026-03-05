import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Vendor from "../../models/Vendor";
import Withdrawal from "../../models/Withdrawal";
import Order from "../../models/Order";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const withdrawals = await Withdrawal.find({ vendorName: vendor.name } as any).sort({ date: -1 });

        // Calculate some basic stats
        const rate = vendor.commission_rate || 10;
        const totalRev = vendor.total_sales;
        const commissionPaid = totalRev * (rate / 100);
        const netEarnings = totalRev - commissionPaid;

        // Available could be netEarnings minus approved withdrawals
        const approvedWithdrawals = withdrawals.filter(w => w.status === "Paid").reduce((acc, curr) => acc + curr.net, 0);
        const available = netEarnings - approvedWithdrawals;

        res.json({
            stats: {
                totalRevenue: totalRev,
                commissionPaid,
                rate,
                netEarnings,
                available: Math.max(0, available)
            },
            payments: withdrawals.map(w => ({
                id: w._id.toString().substring(0, 8).toUpperCase(), // Mock ID
                amount: `$${w.amount.toFixed(2)}`,
                commission: `$${w.commission.toFixed(2)}`,
                net: `$${w.net.toFixed(2)}`,
                status: w.status,
                date: w.date.toISOString().split("T")[0]
            }))
        });
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch earnings" });
    }
});

router.post("/withdraw", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const vendor = await Vendor.findOne();
        if (!vendor) return res.status(404).json({ error: "No vendor found" });

        const { amount } = req.body;
        const numAmount = parseFloat(amount);

        if (isNaN(numAmount) || numAmount <= 0) {
            return res.status(400).json({ error: "Invalid amount" });
        }

        const newWithdrawal = await Withdrawal.create({
            vendorName: vendor.name,
            amount: numAmount,
            commission: 0,
            net: numAmount,
            status: "Requested",
            date: new Date()
        });

        res.json(newWithdrawal);
    } catch (e) {
        res.status(500).json({ error: "Failed to request withdrawal" });
    }
});

export default router;
