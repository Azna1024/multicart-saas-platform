import { useState, useEffect } from "react";
import VendorLayout from "@/components/dashboard/VendorLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertTriangle, Edit, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const VendorInventory = () => {
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editItem, setEditItem] = useState<any>(null);
  const [stockInput, setStockInput] = useState("");

  useEffect(() => {
    fetch("/api/vendor/inventory")
      .then(res => res.json())
      .then(data => {
        setInventory(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const updateStock = async () => {
    if (!editItem || !stockInput) return;
    const newStock = parseInt(stockInput) || 0;

    try {
      await fetch(`/api/vendor/inventory/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stock: newStock })
      });
      const status = newStock === 0 ? "Out of Stock" : newStock < 20 ? "Low Stock" : "In Stock";
      setInventory(inventory.map(i => i.id === editItem.id ? { ...i, stock: newStock, status } : i));
      toast.success(`Stock updated to ${newStock} units`);
      setEditItem(null);
    } catch (e) {
      toast.error("Failed to update stock");
    }
  };

  if (loading) return <VendorLayout title="Loading..." subtitle="Please wait..." children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;

  const lowStockCnt = inventory.filter(i => i.status === "Low Stock").length;
  const outOfStockCnt = inventory.filter(i => i.status === "Out of Stock").length;

  return (
    <VendorLayout title="Stock Management" subtitle="Track inventory levels and stock alerts">
      {(lowStockCnt > 0 || outOfStockCnt > 0) && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-warning/30 bg-warning/5 p-4">
          <AlertTriangle className="h-5 w-5 text-warning" />
          <p className="text-sm text-foreground"><strong>{lowStockCnt} products</strong> have low stock and <strong>{outOfStockCnt} product(s)</strong> are out of stock.</p>
        </div>
      )}
      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Product</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">SKU</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Current Stock</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Total Sold</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((item) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 font-medium text-foreground">{item.name}</td>
                  <td className="px-6 py-4 text-muted-foreground">{item.sku}</td>
                  <td className="px-6 py-4 font-semibold text-foreground">{item.stock}</td>
                  <td className="px-6 py-4 text-foreground">{item.sold}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={
                      item.status === "In Stock" ? "bg-success/10 text-success border-success/20" :
                        item.status === "Low Stock" ? "bg-warning/10 text-warning border-warning/20" :
                          "bg-destructive/10 text-destructive border-destructive/20"
                    }>{item.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => { setEditItem(item); setStockInput(String(item.stock)); }}>
                      <Edit className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={!!editItem} onOpenChange={() => setEditItem(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Update Stock — {editItem?.name}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Current Stock: {editItem?.stock}</Label></div>
            <div><Label>New Stock Quantity</Label><Input type="number" value={stockInput} onChange={e => setStockInput(e.target.value)} className="mt-1" /></div>
            <Button onClick={updateStock} className="w-full bg-gradient-primary text-primary-foreground">Update Stock</Button>
          </div>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
};

export default VendorInventory;
