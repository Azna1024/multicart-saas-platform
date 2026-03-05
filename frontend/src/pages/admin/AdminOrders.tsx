import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye, RefreshCw, CreditCard } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const statusColors: Record<string, string> = {
  Delivered: "bg-success/10 text-success border-success/20",
  Shipped: "bg-info/10 text-info border-info/20",
  Processing: "bg-warning/10 text-warning border-warning/20",
  Pending: "bg-muted text-muted-foreground border-border",
  "Refund Requested": "bg-destructive/10 text-destructive border-destructive/20",
  Refunded: "bg-muted text-muted-foreground border-border",
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewOrder, setViewOrder] = useState<any>(null);
  const [statusDialog, setStatusDialog] = useState<any>(null);

  // 1. Fetch Orders from MongoDB
  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/admin/orders");
      const data = await res.json();
      setOrders(data);
    } catch (err) {
      toast.error("Failed to load orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  // 2. Update Status in MongoDB
  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order ${id} updated to ${newStatus}`);
        fetchOrders(); // Refresh list
        setStatusDialog(null);
      }
    } catch (err) {
      toast.error("Update failed");
    }
  };

  if (loading) return <div className="p-10 text-center text-muted-foreground">Loading Orders...</div>;

  return (
    <DashboardLayout title="Manage Orders" subtitle="View and manage all platform orders">
      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50">
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left font-medium">Order ID</th>
                <th className="px-6 py-4 text-left font-medium">Customer</th>
                <th className="px-6 py-4 text-left font-medium">Amount</th>
                <th className="px-6 py-4 text-left font-medium">Status</th>
                <th className="px-6 py-4 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o: any) => (
                <tr key={o._id} className="border-b border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium text-primary">{o.order_id}</td>
                  <td className="px-6 py-4">{o.customer_name}</td>
                  <td className="px-6 py-4 font-semibold">${o.amount?.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={statusColors[o.status]}>{o.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => setViewOrder(o)}><Eye className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" onClick={() => setStatusDialog(o)}><RefreshCw className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Status Update Dialog */}
      <Dialog open={!!statusDialog} onOpenChange={() => setStatusDialog(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Status — {statusDialog?.order_id}</DialogTitle></DialogHeader>
          <Select onValueChange={(val) => updateStatus(statusDialog._id, val)}>
            <SelectTrigger><SelectValue placeholder="Select new status" /></SelectTrigger>
            <SelectContent>
              {["Pending", "Processing", "Shipped", "Delivered", "Refunded"].map(s => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminOrders;