import { useState, useEffect } from "react";
import VendorLayout from "@/components/dashboard/VendorLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, FileText, RefreshCw, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const statusColors: Record<string, string> = {
  Delivered: "bg-success/10 text-success border-success/20",
  Shipped: "bg-info/10 text-info border-info/20",
  Processing: "bg-warning/10 text-warning border-warning/20",
  Pending: "bg-muted text-muted-foreground border-border",
  "Refund Requested": "bg-destructive/10 text-destructive border-destructive/20",
};

const VendorOrders = () => {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewOrder, setViewOrder] = useState<any>(null);
  const [statusDialog, setStatusDialog] = useState<any>(null);

  useEffect(() => {
    fetch("/api/vendor/orders")
      .then(res => res.json())
      .then(data => {
        setOrders(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const updateStatus = async (id: string, realId: string, newStatus: string) => {
    try {
      await fetch(`/api/vendor/orders/${realId}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      setOrders(orders.map(o => o.id === id ? { ...o, status: newStatus } : o));
      toast.success(`Order ${id} updated to ${newStatus}`);
      setStatusDialog(null);
    } catch (e) {
      toast.error("Failed to update order status");
    }
  };

  if (loading) return <VendorLayout title="Loading..." subtitle="Please wait..." children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;

  const printInvoice = (order: any) => {
    const invoiceWindow = window.open("", "_blank");
    if (invoiceWindow) {
      invoiceWindow.document.write(`
        <html><head><title>Invoice ${order.id}</title><style>body{font-family:sans-serif;padding:40px}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{padding:12px;border:1px solid #ddd;text-align:left}</style></head>
        <body><h1>Invoice</h1><p><strong>Order:</strong> ${order.id}</p><p><strong>Customer:</strong> ${order.customer}</p><p><strong>Date:</strong> ${order.date}</p>
        <table><tr><th>Items</th><th>Amount</th><th>Status</th></tr><tr><td>${order.items} items</td><td>${order.amount}</td><td>${order.status}</td></tr></table>
        <p style="margin-top:20px"><strong>Total: ${order.amount}</strong></p></body></html>
      `);
      invoiceWindow.print();
    }
    toast.success("Invoice generated!");
  };

  return (
    <VendorLayout title="Customer Orders" subtitle="View and manage orders from your customers">
      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Order ID</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Customer</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Items</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Amount</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 font-medium text-primary">{o.id}</td>
                  <td className="px-6 py-4 text-foreground">{o.customer}</td>
                  <td className="px-6 py-4 text-foreground">{o.items}</td>
                  <td className="px-6 py-4 font-medium text-foreground">{o.amount}</td>
                  <td className="px-6 py-4"><Badge variant="outline" className={statusColors[o.status]}>{o.status}</Badge></td>
                  <td className="px-6 py-4 text-muted-foreground">{o.date}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setViewOrder(o)}><Eye className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setStatusDialog(o)}><RefreshCw className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => printInvoice(o)}><FileText className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!viewOrder} onOpenChange={() => setViewOrder(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Order Details — {viewOrder?.id}</DialogTitle></DialogHeader>
          {viewOrder && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-muted-foreground">Customer</span><span className="font-medium text-foreground">{viewOrder.customer}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Items</span><span className="text-foreground">{viewOrder.items}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Amount</span><span className="font-medium text-foreground">{viewOrder.amount}</span></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Status</span><Badge variant="outline" className={statusColors[viewOrder.status]}>{viewOrder.status}</Badge></div>
              <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="text-foreground">{viewOrder.date}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={!!statusDialog} onOpenChange={() => setStatusDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Status — {statusDialog?.id}</DialogTitle></DialogHeader>
          <Select onValueChange={(val) => statusDialog && updateStatus(statusDialog.id, statusDialog.realId, val)}>
            <SelectTrigger><SelectValue placeholder="Select new status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Processing">Processing</SelectItem>
              <SelectItem value="Shipped">Shipped</SelectItem>
              <SelectItem value="Delivered">Delivered</SelectItem>
            </SelectContent>
          </Select>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
};

export default VendorOrders;
