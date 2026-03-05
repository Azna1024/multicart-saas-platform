import CustomerLayout from "@/components/customer/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Minus, Plus, Trash2, Tag } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { toast } from "sonner";

const Cart = () => {
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [coupon, setCoupon] = useState("");

  useEffect(() => {
    fetch("/api/customer/cart")
      .then(res => res.json())
      .then(data => {
        setCart(data);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to load cart");
        setLoading(false);
      });
  }, []);

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const updateQty = async (productId: string, delta: number) => {
    const item = cart.find(i => i.productId === productId);
    if (!item) return;

    if (item.qty + delta < 1) return;

    // Optimistic update
    setCart(cart.map((i) => i.productId === productId ? { ...i, qty: i.qty + delta } : i));

    try {
      await fetch("/api/customer/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: { productId, qty: delta } })
      });
    } catch (err) {
      toast.error("Failed to update quantity");
      // Revert optimism if failed (simplified here)
    }
  };

  const remove = async (productId: string) => {
    // Optimistic update
    setCart(cart.filter((i) => i.productId !== productId));

    try {
      await fetch(`/api/customer/cart/${productId}`, { method: "DELETE" });
      toast.success("Item removed");
    } catch (err) {
      toast.error("Failed to remove item");
    }
  };

  if (loading) return <CustomerLayout><div className="flex h-64 items-center justify-center">Loading cart...</div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-foreground">My Cart</h1>
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            {cart.length === 0 ? (
              <div className="rounded-xl border border-border bg-card p-12 text-center">
                <p className="text-muted-foreground">Your cart is empty</p>
                <Link to="/shop"><Button className="mt-4">Continue Shopping</Button></Link>
              </div>
            ) : (
              <div className="space-y-4">
                {cart.map((item) => (
                  <div key={item.productId} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
                    <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-muted/50 text-3xl">{item.image || "📦"}</div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">{item.name}</h3>
                      <p className="text-xs text-muted-foreground">by {item.vendor}</p>
                      <p className="mt-1 text-lg font-bold text-foreground">${item.price}</p>
                    </div>
                    <div className="flex items-center rounded-lg border border-border">
                      <Button variant="ghost" size="sm" onClick={() => updateQty(item.productId, -1)}><Minus className="h-3 w-3" /></Button>
                      <span className="w-8 text-center text-sm font-medium">{item.qty}</span>
                      <Button variant="ghost" size="sm" onClick={() => updateQty(item.productId, 1)}><Plus className="h-3 w-3" /></Button>
                    </div>
                    <p className="w-20 text-right font-semibold text-foreground">${(item.price * item.qty).toFixed(2)}</p>
                    <Button variant="ghost" size="sm" className="text-destructive" onClick={() => remove(item.productId)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Order Summary</h3>
            <div className="mb-4 flex gap-2">
              <Input placeholder="Coupon code" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
              <Button variant="outline" className="gap-1"><Tag className="h-4 w-4" /> Apply</Button>
            </div>
            <div className="space-y-3 border-t border-border pt-4">
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span className="text-foreground">${subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax (8%)</span><span className="text-foreground">${tax.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span className="text-accent font-medium">Free</span></div>
              <div className="flex justify-between border-t border-border pt-3 text-lg font-bold"><span className="text-foreground">Total</span><span className="text-foreground">${total.toFixed(2)}</span></div>
            </div>
            <Link to="/checkout">
              <Button className="mt-6 w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">Proceed to Checkout</Button>
            </Link>
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Cart;
