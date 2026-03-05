import { useState, useEffect } from "react";
import CustomerLayout from "@/components/customer/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, Lock } from "lucide-react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const Checkout = () => {
  const navigate = useNavigate();
  const [paymentMethod, setPaymentMethod] = useState("stripe");
  const [orderItems, setOrderItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customer/cart")
      .then((res) => res.json())
      .then((data) => {
        setOrderItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const subtotal = orderItems.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const placeOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (orderItems.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }
    const form = e.target as HTMLFormElement;
    const firstName = (form.elements[0] as HTMLInputElement).value;
    const lastName = (form.elements[1] as HTMLInputElement).value;

    try {
      await fetch("/api/customer/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          payment_method: paymentMethod,
          amount: total.toFixed(2),
          items: orderItems,
          customer_name: `${firstName} ${lastName}`
        })
      });
      toast.success("Order placed successfully! 🎉");
      setTimeout(() => navigate("/orders"), 1500);
    } catch (err) {
      toast.error("Failed to place order.");
    }
  };

  if (loading) return <CustomerLayout><div className="flex h-64 items-center justify-center">Loading...</div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 font-display text-3xl font-bold text-foreground">Secure Checkout</h1>
        <form onSubmit={placeOrder}>
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Shipping Address</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div><Label>First Name</Label><Input className="mt-1" placeholder="John" required /></div>
                  <div><Label>Last Name</Label><Input className="mt-1" placeholder="Doe" required /></div>
                  <div className="sm:col-span-2"><Label>Address</Label><Input className="mt-1" placeholder="123 Main St" required /></div>
                  <div><Label>City</Label><Input className="mt-1" placeholder="New York" required /></div>
                  <div><Label>State</Label><Input className="mt-1" placeholder="NY" required /></div>
                  <div><Label>ZIP Code</Label><Input className="mt-1" placeholder="10001" required /></div>
                  <div><Label>Phone</Label><Input className="mt-1" placeholder="+1 (555) 000-0000" /></div>
                </div>
              </div>
              <div className="rounded-xl border border-border bg-card p-6">
                <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Payment Method</h3>
                <div className="mb-4 flex gap-3">
                  <Button type="button" variant="outline" className={`flex-1 gap-2 ${paymentMethod === "stripe" ? "border-primary text-primary" : ""}`} onClick={() => setPaymentMethod("stripe")}><CreditCard className="h-4 w-4" /> Stripe</Button>
                  <Button type="button" variant="outline" className={`flex-1 gap-2 ${paymentMethod === "razorpay" ? "border-primary text-primary" : ""}`} onClick={() => setPaymentMethod("razorpay")}>Razorpay</Button>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2"><Label>Card Number</Label><Input className="mt-1" placeholder="4242 4242 4242 4242" required /></div>
                  <div><Label>Expiry</Label><Input className="mt-1" placeholder="MM/YY" required /></div>
                  <div><Label>CVV</Label><Input className="mt-1" placeholder="123" required /></div>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-6 shadow-card">
              <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Order Summary</h3>
              <div className="space-y-3 border-b border-border pb-4">
                {orderItems.map((i) => (
                  <div key={i.name} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{i.name} × {i.qty}</span>
                    <span className="text-foreground">${(i.price * i.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-4">
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Subtotal</span><span>${subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Tax</span><span>${tax.toFixed(2)}</span></div>
                <div className="flex justify-between text-sm"><span className="text-muted-foreground">Shipping</span><span className="font-medium text-accent">Free</span></div>
                <div className="flex justify-between border-t border-border pt-3 text-lg font-bold"><span>Total</span><span>${total.toFixed(2)}</span></div>
              </div>
              <Button type="submit" className="mt-6 w-full gap-2 bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
                <Lock className="h-4 w-4" /> Place Order — ${total.toFixed(2)}
              </Button>
              <p className="mt-3 text-center text-xs text-muted-foreground">Your payment is secure and encrypted</p>
            </div>
          </div>
        </form>
      </div>
    </CustomerLayout>
  );
};

export default Checkout;
