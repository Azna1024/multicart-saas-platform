import { useState, useEffect } from "react";
import CustomerLayout from "@/components/customer/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Trash2, Star } from "lucide-react";
import { toast } from "sonner";

const initialWishlist = [
  { id: 4, name: "Running Shoes X1", vendor: "SportZone", price: 159.00, rating: 4.9, image: "👟", category: "Sports" },
  { id: 8, name: "Smart Watch Pro", vendor: "TechGadgets", price: 299.99, rating: 4.7, image: "⌚", category: "Electronics" },
  { id: 2, name: "Silk Summer Dress", vendor: "FashionHub", price: 89.50, rating: 4.5, image: "👗", category: "Fashion" },
];

const Wishlist = () => {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customer/wishlist")
      .then(res => res.json())
      .then(data => {
        setItems(data);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to load wishlist");
        setLoading(false);
      });
  }, []);

  const moveToCart = async (item: any) => {
    try {
      // Add to cart
      await fetch("/api/customer/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: { productId: item.productId, name: item.name, vendor: item.vendor, price: item.price, qty: 1, image: item.image } })
      });

      // Remove from wishlist
      await fetch(`/api/customer/wishlist/${item.productId}`, { method: "DELETE" });

      setItems(items.filter(i => i.productId !== item.productId));
      toast.success(`${item.name} moved to cart!`);
    } catch (err) {
      toast.error("Failed to move item to cart");
    }
  };

  const removeItem = async (productId: string) => {
    try {
      await fetch(`/api/customer/wishlist/${productId}`, { method: "DELETE" });
      setItems(items.filter(i => i.productId !== productId));
      toast.success("Removed from wishlist");
    } catch (err) {
      toast.error("Failed to remove item");
    }
  };

  if (loading) return <CustomerLayout><div className="flex h-64 items-center justify-center">Loading wishlist...</div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-foreground">My Wishlist</h1>
        {items.length === 0 ? (
          <div className="rounded-xl border border-border bg-card p-12 text-center">
            <p className="text-muted-foreground">Your wishlist is empty</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <div key={item.productId} className="rounded-xl border border-border bg-card shadow-card">
                <div className="flex h-48 items-center justify-center rounded-t-xl bg-muted/50 text-6xl">{item.image || "📦"}</div>
                <div className="p-4">
                  <Badge variant="secondary" className="mb-2 text-xs">{item.category || "General"}</Badge>
                  <h3 className="font-medium text-foreground">{item.name}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">by {item.vendor}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span className="text-sm font-medium">{item.rating || 0}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-lg font-bold text-foreground">${item.price}</span>
                    <div className="flex gap-2">
                      <Button size="sm" className="gap-1" onClick={() => moveToCart(item)}><ShoppingCart className="h-3.5 w-3.5" /> Add to Cart</Button>
                      <Button size="sm" variant="ghost" className="text-destructive" onClick={() => removeItem(item.productId)}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerLayout>
  );
};

export default Wishlist;
