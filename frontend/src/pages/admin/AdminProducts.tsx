import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Star, Trash2, Eye, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const categories = ["All", "Electronics", "Fashion", "Home", "Sports", "Books", "Beauty"];

// Define the base URL for your backend
const API_BASE_URL = "http://localhost:5000/api/admin/products";

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState("All");
  const [viewProduct, setViewProduct] = useState<any>(null);

  // Helper function to get a valid User ID
  const getUserId = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) return null;
    try {
      const user = JSON.parse(storedUser);
      const id = user._id || user.id;
      // Ensure it's not the literal string "undefined"
      return (id && id !== "undefined") ? String(id) : null;
    } catch (e) {
      return null;
    }
  };

  // Load products from DB
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const userId = getUserId();

      if (!userId) {
        throw new Error("Invalid session. Please login again.");
      }

      const response = await fetch(API_BASE_URL, {
        headers: { 
          "x-user-id": userId,
          "Content-Type": "application/json"
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fetch products");
      }

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error: any) {
      console.error("Fetch Error:", error);
      toast.error(error.message || "Error loading products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchProducts(); 
  }, []);

  const toggleFeatured = async (product: any) => {
    try {
      const userId = getUserId();
      if (!userId) {
        toast.error("Session expired");
        return;
      }

      const response = await fetch(`${API_BASE_URL}/toggle-featured`, {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json", 
          "x-user-id": userId 
        },
        body: JSON.stringify({ id: product._id, featured: product.featured })
      });

      if (response.ok) {
        toast.success(product.featured ? "Unfeatured" : "Featured");
        fetchProducts();
      } else {
        toast.error("Failed to update status");
      }
    } catch (error) {
      toast.error("Failed to update status");
    }
  };

  const deleteProduct = async (id: string) => {
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      const userId = getUserId();
      if (!userId) return;

      const response = await fetch(`${API_BASE_URL}/${id}`, {
        method: "DELETE",
        headers: { "x-user-id": userId }
      });

      if (!response.ok) throw new Error("Delete failed");
      toast.success("Product deleted");
      setProducts(products.filter((p: any) => p._id !== id));
    } catch (error) {
      toast.error("Delete failed");
    }
  };

  const filtered = Array.isArray(products)
    ? (activeCategory === "All" ? products : products.filter((p: any) => p.category === activeCategory))
    : [];

  return (
    <DashboardLayout title="Manage Products" subtitle="Live Inventory Control">
      <div className="mb-6 flex flex-wrap gap-2">
        {categories.map((c) => (
          <Button 
            key={c} 
            size="sm" 
            variant={c === activeCategory ? "default" : "outline"} 
            onClick={() => setActiveCategory(c)}
          >
            {c}
          </Button>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-40 items-center justify-center"><Loader2 className="animate-spin" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left">Product</th>
                  <th className="px-6 py-4 text-left">Vendor</th>
                  <th className="px-6 py-4 text-left">Price</th>
                  <th className="px-6 py-4 text-left">Stock</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p: any) => (
                  <tr key={p._id} className="border-b border-border hover:bg-muted/30">
                    <td className="px-6 py-4 font-medium flex items-center gap-2">
                      {p.name} {p.featured && <Star className="h-3 w-3 fill-warning text-warning" />}
                    </td>
                    {/* Fixed mapping to match your DB Screenshot key: vendorName */}
                    <td className="px-6 py-4 text-muted-foreground">{p.vendorName || p.vendor || "N/A"}</td>
                    <td className="px-6 py-4 font-medium">${p.price}</td>
                    <td className="px-6 py-4">{p.stock}</td>
                    <td className="px-6 py-4">
                      <Badge 
                        variant="outline" 
                        className={p.stock > 0 ? "text-success border-success/20 bg-success/10" : "text-destructive border-destructive/20 bg-destructive/10"}
                      >
                        {p.stock > 0 ? "Active" : "Out of Stock"}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setViewProduct(p)}><Eye className="h-4 w-4" /></Button>
                        <Button size="sm" variant="ghost" onClick={() => toggleFeatured(p)}>
                          <Star className={`h-4 w-4 ${p.featured ? "fill-warning text-warning" : ""}`} />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive" onClick={() => deleteProduct(p._id)}><Trash2 className="h-4 w-4" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Dialog open={!!viewProduct} onOpenChange={() => setViewProduct(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Product Details</DialogTitle></DialogHeader>
          {viewProduct && (
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b pb-2"><span>Name</span><span className="font-bold">{viewProduct.name}</span></div>
              <div className="flex justify-between border-b pb-2"><span>Vendor</span><span>{viewProduct.vendorName || viewProduct.vendor}</span></div>
              <div className="flex justify-between border-b pb-2"><span>Category</span><Badge>{viewProduct.category}</Badge></div>
              <div className="flex justify-between border-b pb-2"><span>Price</span><span className="text-primary font-bold">${viewProduct.price}</span></div>
              <div className="flex justify-between border-b pb-2"><span>Stock</span><span>{viewProduct.stock} units</span></div>
              <div className="flex justify-between border-b pb-2"><span>Featured</span><span>{viewProduct.featured ? "Yes" : "No"}</span></div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default AdminProducts;