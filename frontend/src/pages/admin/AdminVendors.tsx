import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CheckCircle, XCircle, Ban, Eye, Settings, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const statusColors: Record<string, string> = {
  Active: "bg-success/10 text-success border-success/20",
  Pending: "bg-warning/10 text-warning border-warning/20",
  Suspended: "bg-destructive/10 text-destructive border-destructive/20",
};

const AdminVendors = () => {
  const [vendors, setVendors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewVendor, setViewVendor] = useState<any>(null);
  const [settingsVendor, setSettingsVendor] = useState<any>(null);
  const [commissionInput, setCommissionInput] = useState("");

  const fetchVendors = async () => {
    try {
      // Ensure this matches your local backend URL
      const res = await fetch("/api/admin/vendors");
      const data = await res.json();
      setVendors(data);
    } catch (err) {
      toast.error("Failed to load vendors from server");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, []);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/admin/vendors/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        toast.success(`Vendor status updated to ${newStatus}`);
        fetchVendors();
      }
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const updateCommission = async () => {
    if (!settingsVendor || !commissionInput) return;
    try {
      const res = await fetch(`/api/admin/vendors/${settingsVendor._id}/commission`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commission: Number(commissionInput) }),
      });

      if (res.ok) {
        toast.success(`Commission updated to ${commissionInput}%`);
        setSettingsVendor(null);
        fetchVendors();
      }
    } catch (err) {
      toast.error("Update failed");
    }
  };

  const rejectVendor = async (id: string) => {
    if (!confirm("Are you sure you want to remove this vendor?")) return;
    try {
      await fetch(`/api/admin/vendors/${id}`, { method: "DELETE" });
      toast.success("Vendor removed");
      fetchVendors();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  // Badge counters updated to match DB status
  const activeCnt = vendors.filter(v => v.status === "Active").length;
  const pendingCnt = vendors.filter(v => v.status === "Pending").length;
  const suspendedCnt = vendors.filter(v => v.status === "Suspended").length;

  return (
    <DashboardLayout title="Manage Vendors" subtitle="Control platform access and commissions">
      <div className="mb-6 flex gap-2">
        <Badge variant="outline" className="bg-success/10 text-success border-success/20 px-3 py-1">Active: {activeCnt}</Badge>
        <Badge variant="outline" className="bg-warning/10 text-warning border-warning/20 px-3 py-1">Pending: {pendingCnt}</Badge>
        <Badge variant="outline" className="bg-destructive/10 text-destructive border-destructive/20 px-3 py-1">Suspended: {suspendedCnt}</Badge>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-10 flex justify-center"><Loader2 className="animate-spin text-primary" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 text-left font-medium">Vendor</th>
                  <th className="px-6 py-4 text-left font-medium">Status</th>
                  <th className="px-6 py-4 text-left font-medium">Products</th>
                  <th className="px-6 py-4 text-left font-medium">Sales</th>
                  <th className="px-6 py-4 text-left font-medium">Commission</th>
                  <th className="px-6 py-4 text-left font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((v) => (
                  <tr key={v._id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-foreground">{v.name}</div>
                      <div className="text-xs text-muted-foreground">{v.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={statusColors[v.status]}>{v.status}</Badge>
                    </td>
                    {/* Updated to products_count from your DB */}
                    <td className="px-6 py-4">{v.products_count || 0}</td>
                    {/* Updated to total_sales from your DB */}
                    <td className="px-6 py-4 font-medium">${v.total_sales?.toLocaleString() || 0}</td>
                    {/* Updated to commission_rate from your DB */}
                    <td className="px-6 py-4">{v.commission_rate}%</td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        {v.status === "Pending" && (
                          <>
                            <Button size="sm" variant="ghost" className="text-success h-8 w-8 p-0" onClick={() => updateStatus(v._id, "Active")}><CheckCircle className="h-4 w-4" /></Button>
                            <Button size="sm" variant="ghost" className="text-destructive h-8 w-8 p-0" onClick={() => rejectVendor(v._id)}><XCircle className="h-4 w-4" /></Button>
                          </>
                        )}
                        {v.status === "Active" && (
                          <Button size="sm" variant="ghost" className="text-warning h-8 w-8 p-0" onClick={() => updateStatus(v._id, "Suspended")}><Ban className="h-4 w-4" /></Button>
                        )}
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => setViewVendor(v)}><Eye className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setSettingsVendor(v); setCommissionInput(v.commission_rate); }}><Settings className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* View Dialog */}
      <Dialog open={!!viewVendor} onOpenChange={() => setViewVendor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Vendor Details</DialogTitle></DialogHeader>
          {viewVendor && (
            <div className="space-y-3 text-sm pt-4">
              <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Store Name</span><span className="font-bold">{viewVendor.name}</span></div>
              <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Status</span><Badge variant="outline" className={statusColors[viewVendor.status]}>{viewVendor.status}</Badge></div>
              <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Products</span><span>{viewVendor.products_count}</span></div>
              <div className="flex justify-between border-b pb-2"><span className="text-muted-foreground">Joined</span><span>{new Date(viewVendor.joined_date).toLocaleDateString()}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={!!settingsVendor} onOpenChange={() => setSettingsVendor(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Settings: {settingsVendor?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4 pt-4">
            <div><Label>Global Commission Rate (%)</Label><Input type="number" value={commissionInput} onChange={e => setCommissionInput(e.target.value)} className="mt-2" /></div>
            <Button onClick={updateCommission} className="w-full bg-primary text-primary-foreground hover:opacity-90">Update Vendor Rate</Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminVendors;