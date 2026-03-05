import { useState, useEffect } from "react";
import CustomerLayout from "@/components/customer/CustomerLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileText, Eye, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const statusColors: Record<string, string> = {
  Delivered: "bg-success/10 text-success border-success/20",
  Shipped: "bg-info/10 text-info border-info/20",
  Processing: "bg-warning/10 text-warning border-warning/20",
  Refunded: "bg-muted text-muted-foreground border-border",
  "Refund Requested": "bg-destructive/10 text-destructive border-destructive/20",
};

import { Loader2 } from "lucide-react";

const Orders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewOrder, setViewOrder] = useState<any | null>(null);

  useEffect(() => {
    fetch("/api/customer/orders")
      .then((res) => res.json())
      .then((json) => {
        setOrders(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const requestRefund = (id: string, orderId: string) => {
    // Ideally patch the DB here
    setOrders(orders.map(o => o._id === id ? { ...o, status: "Refund Requested" } : o));
    toast.success(`Refund requested for ${orderId}`);
  };

  const downloadInvoice = (order: any) => {
    const invoiceWindow = window.open("", "_blank");
    if (invoiceWindow) {
      invoiceWindow.document.write(`
        <html><head><title>Invoice ${order.order_id}</title><style>body{font-family:sans-serif;padding:40px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:12px;border:1px solid #ddd;text-align:left}</style></head>
        <body><h1>Invoice — ${order.order_id}</h1><p><strong>Date:</strong> ${new Date(order.date).toLocaleDateString()}</p>
        <table><tr><th>Items</th><th>Total</th></tr><tr><td>${order.items?.map((i: any) => i.product).join(", ")}</td><td>$${order.amount}</td></tr></table>
        <p style="margin-top:20px"><strong>Total: $${order.amount}</strong></p></body></html>
      `);
      invoiceWindow.print();
    }
    toast.success("Invoice downloaded!");
  };

  if (loading) return <CustomerLayout><div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-foreground">My Orders</h1>
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="rounded-xl border border-border bg-card p-6 shadow-card">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium text-primary">{o.order_id}</span>
                    <Badge variant="outline" className={statusColors[o.status]}>{o.status}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{o.items?.map((i: any) => i.product).join(", ")}</p>
                  <p className="mt-1 text-xs text-muted-foreground">Ordered on {new Date(o.date).toLocaleDateString()}</p>
                  {o.tracking && <p className="mt-1 text-xs text-muted-foreground">Tracking: {o.tracking}</p>}
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-foreground">${o.amount}</span>
                  <div className="flex gap-1">
                    <Button size="sm" variant="outline" className="gap-1" onClick={() => setViewOrder(o)}><Eye className="h-3.5 w-3.5" /> Details</Button>
                    <Button size="sm" variant="outline" className="gap-1" onClick={() => downloadInvoice(o)}><FileText className="h-3.5 w-3.5" /> Invoice</Button>
                    {o.status === "Delivered" && <Button size="sm" variant="outline" className="gap-1 text-destructive" onClick={() => requestRefund(o._id, o.order_id)}><RotateCcw className="h-3.5 w-3.5" /> Refund</Button>}
                  </div>
                </div>
              </div>
            </div>
          ))}
          {orders.length === 0 && <div className="text-center py-10 text-muted-foreground">No orders found.</div>}
        </div>
      </div>

      <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Order Details — {viewOrder?.order_id}</DialogTitle></DialogHeader>
          {viewOrder && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span className="text-foreground">{viewOrder.items?.map((i: any) => i.product).join(", ")}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Total</span><span className="font-medium text-foreground">${viewOrder.amount}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="outline" className={statusColors[viewOrder.status]}>{viewOrder.status}</Badge></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="text-foreground">{new Date(viewOrder.date).toLocaleDateString()}</span></div>
              {viewOrder.tracking && <div className="flex justify-between"><span className="text-muted-foreground">Tracking</span><span className="text-foreground">{viewOrder.tracking}</span></div>}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </CustomerLayout>
  );
};

export default Orders;
