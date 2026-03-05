import { useState, useEffect } from "react";
import VendorLayout from "@/components/dashboard/VendorLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Edit, Trash2, Image, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const emptyProduct = { id: "", name: "", category: "Electronics", price: "", discount: "0", stock: 0, status: "Active" };

const VendorProducts = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<any>(null);
  const [form, setForm] = useState(emptyProduct);

  useEffect(() => {
    fetch("/api/vendor/products")
      .then(res => res.json())
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const openAdd = () => { setEditProduct(null); setForm({ ...emptyProduct }); setDialogOpen(true); };
  const openEdit = (p: any) => { setEditProduct(p); setForm({ ...p }); setDialogOpen(true); };

  const save = async () => {
    if (!form.name || !form.price) { toast.error("Name and price are required"); return; }

    try {
      if (editProduct) {
        const res = await fetch(`/api/vendor/products/${form.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(form)
        });
        const updated = await res.json();
        setProducts(products.map(p => p.id === updated._id ? { ...updated, id: updated._id } : p));
        toast.success("Product updated successfully!");
      } else {
        const payload = { ...form };
        delete (payload as any).id;
        const res = await fetch(`/api/vendor/products`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const added = await res.json();
        setProducts([...products, { ...added, id: added._id }]);
        toast.success("Product added successfully!");
      }
      setDialogOpen(false);
    } catch (e) {
      toast.error("Failed to save product");
    }
  };

  const deleteProduct = async (id: string) => {
    try {
      await fetch(`/api/vendor/products/${id}`, { method: "DELETE" });
      setProducts(products.filter(p => p.id !== id));
      toast.success("Product deleted!");
    } catch (e) {
      toast.error("Failed to delete product");
    }
  };

  if (loading) return <VendorLayout title="Loading..." subtitle="Please wait..." children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;

  return (
    <VendorLayout title="My Products" subtitle="Add, edit, and manage your product listings">
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{products.length} products</p>
        <Button className="gap-2 bg-gradient-primary text-primary-foreground" onClick={openAdd}><Plus className="h-4 w-4" /> Add Product</Button>
      </div>
      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Product</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Category</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Price</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Discount</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Stock</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 font-medium text-foreground">{p.name}</td>
                  <td className="px-6 py-4"><Badge variant="secondary">{p.category}</Badge></td>
                  <td className="px-6 py-4 text-foreground">${p.price}</td>
                  <td className="px-6 py-4 text-foreground">{p.discount}%</td>
                  <td className="px-6 py-4 text-foreground">{p.stock}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={
                      p.status === "Active" ? "bg-success/10 text-success border-success/20" :
                        p.status === "Low Stock" ? "bg-warning/10 text-warning border-warning/20" :
                          "bg-destructive/10 text-destructive border-destructive/20"
                    }>{p.status}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openEdit(p)}><Edit className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => toast.info("Image upload (demo)")}><Image className="h-4 w-4" /></Button>
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-destructive" onClick={() => deleteProduct(p.id)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{editProduct ? "Edit Product" : "Add New Product"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div><Label>Product Name</Label><Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="mt-1" /></div>
            <div><Label>Category</Label>
              <Select value={form.category} onValueChange={val => setForm({ ...form, category: val })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Electronics">Electronics</SelectItem>
                  <SelectItem value="Accessories">Accessories</SelectItem>
                  <SelectItem value="Fashion">Fashion</SelectItem>
                  <SelectItem value="Sports">Sports</SelectItem>
                  <SelectItem value="Home">Home</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Price ($)</Label><Input type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} className="mt-1" /></div>
              <div><Label>Discount (%)</Label><Input type="number" value={form.discount} onChange={e => setForm({ ...form, discount: e.target.value })} className="mt-1" /></div>
            </div>
            <div><Label>Stock Quantity</Label><Input type="number" value={form.stock} onChange={e => setForm({ ...form, stock: parseInt(e.target.value) || 0 })} className="mt-1" /></div>
            <Button onClick={save} className="w-full bg-gradient-primary text-primary-foreground">{editProduct ? "Update Product" : "Add Product"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
};

export default VendorProducts;
