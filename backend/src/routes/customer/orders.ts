import { Router, Request, Response } from "express";
import { dbConnect } from "../../lib/mongodb";
import Order from "../../models/Order";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();

        // For now, we'll fetch all orders or filter by customer if we had auth
        // Since we don't have current user context, we'll return all orders for the demonstration
        const orders = await Order.find().sort({ date: -1 });

        res.json(orders);
    } catch (e) {
        console.error("Customer orders error:", e);
        res.status(500).json({ error: "Customer orders data fetch failed" });
    }
});

import Cart from "../../models/Cart";

router.post("/", async (req: Request, res: Response) => {
    try {
        await dbConnect();
        const { items, amount, payment_method, customer_name } = req.body;

        // Find which vendors need orders
        const vendors = [...new Set(items.map((i: any) => i.vendor))];

        // Group items by vendor, or simply create one unified order
        // The project's Order schema stores `vendor_name: String`
        // We will just create an order for the first vendor for simplicity if there are multiple,
        // or join them. Let's just create separate orders for each vendor.
        const createdOrders = [];

        for (const vendor of vendors) {
            const vendorItems = items.filter((i: any) => i.vendor === vendor);
            const vendorTotal = vendorItems.reduce((acc: number, item: any) => acc + (item.price * item.qty), 0);

            const newOrder = await Order.create({
                order_id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
                customer_name: customer_name || "Guest Customer",
                vendor_name: vendor as string,
                items: vendorItems.map((i: any) => ({ product: i.name, quantity: i.qty, price: i.price, productId: i.productId })),
                amount: vendorTotal + (vendorTotal * 0.08), // Assuming flat 8% tax
                payment_method: payment_method || "Stripe",
                status: "Processing",
                date: new Date()
            });
            createdOrders.push(newOrder);
        }

        // Clear cart for the guest session
        await Cart.findOneAndUpdate(
            { customerId: "guest" },
            { $set: { items: [] } }
        );

        res.status(201).json(createdOrders);
    } catch (e) {
        console.error("Customer order create error:", e);
        res.status(500).json({ error: "Failed to place order" });
    }
});

export default router;
