import CustomerLayout from "@/components/customer/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart, Heart, Minus, Plus, Truck, Shield, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";

const reviews = [
  { user: "Sarah C.", rating: 5, text: "Amazing sound quality! Best earbuds I've owned.", date: "2026-02-28" },
  { user: "Mike R.", rating: 4, text: "Great product, comfortable fit. Battery life is impressive.", date: "2026-02-25" },
  { user: "Emma W.", rating: 5, text: "Noise cancellation is top-notch. Highly recommended!", date: "2026-02-20" },
];

const ProductDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    fetch(`/api/customer/products/${id}`)
      .then(res => res.json())
      .then(data => {
        setProduct(data);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to fetch product details");
        setLoading(false);
      });
  }, [id]);

  const addToCart = async () => {
    if (!product) return;
    try {
      await fetch("/api/customer/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: { productId: product._id, name: product.name, vendor: product.vendorName, price: product.price, qty: qty, image: product.image } })
      });
      toast.success(`${qty}x ${product.name} added to cart!`);
    } catch (err) {
      toast.error("Failed to add to cart");
    }
  };

  const addToWishlist = async () => {
    if (!product) return;
    try {
      await fetch("/api/customer/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: { productId: product._id, name: product.name, vendor: product.vendorName, price: product.price, rating: product.rating, image: product.image, category: product.category } })
      });
      toast.success(`${product.name} added to wishlist!`);
    } catch (err) {
      toast.error("Failed to add to wishlist");
    }
  };

  if (loading) return <CustomerLayout><div className="flex h-64 items-center justify-center">Loading product...</div></CustomerLayout>;
  if (!product) return <CustomerLayout><div className="flex h-64 items-center justify-center">Product not found.</div></CustomerLayout>;

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="flex h-96 items-center justify-center rounded-2xl bg-muted/50 text-9xl">{product.image || "📦"}</div>
          <div>
            <Badge variant="secondary" className="mb-3">{product.category}</Badge>
            <h1 className="mb-2 font-display text-3xl font-bold text-foreground">{product.name}</h1>
            <p className="mb-4 text-sm text-muted-foreground">by {product.vendorName}</p>
            <div className="mb-4 flex items-center gap-2">
              <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`h-4 w-4 ${i < Math.floor(product.rating || 0) ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
              <span className="text-sm font-medium text-foreground">{product.rating || 0}</span>
              <span className="text-sm text-muted-foreground">({product.reviews || 0} reviews)</span>
            </div>
            <div className="mb-6 flex items-baseline gap-3">
              <span className="font-display text-3xl font-extrabold text-foreground">${product.price}</span>
              {product.originalPrice && <span className="text-lg text-muted-foreground line-through">${product.originalPrice}</span>}
              {product.originalPrice && <Badge className="bg-destructive text-destructive-foreground">{Math.round((1 - product.price / product.originalPrice) * 100)}% OFF</Badge>}
            </div>
            <p className="mb-6 text-sm leading-relaxed text-muted-foreground">{product.description || "No description available."}</p>
            <div className="mb-6 flex items-center gap-4">
              <div className="flex items-center rounded-lg border border-border">
                <Button variant="ghost" size="sm" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></Button>
                <span className="w-12 text-center font-medium text-foreground">{qty}</span>
                <Button variant="ghost" size="sm" onClick={() => setQty(qty + 1)}><Plus className="h-4 w-4" /></Button>
              </div>
              <span className="text-sm text-muted-foreground">{product.stock} in stock</span>
            </div>
            <div className="mb-6 flex gap-3">
              <Button className="flex-1 gap-2 bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90" onClick={addToCart}><ShoppingCart className="h-4 w-4" /> Add to Cart</Button>
              <Button variant="outline" className="gap-2" onClick={addToWishlist}><Heart className="h-4 w-4" /> Wishlist</Button>
            </div>
            <div className="space-y-3 rounded-lg border border-border bg-muted/30 p-4">
              {[{ icon: Truck, text: "Free shipping on orders over $50" }, { icon: Shield, text: "1-year warranty included" }, { icon: RotateCcw, text: "30-day return policy" }].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3 text-sm text-muted-foreground"><Icon className="h-4 w-4 text-accent" />{text}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-12">
          <h2 className="mb-6 font-display text-2xl font-bold text-foreground">Customer Reviews</h2>
          <div className="space-y-4">
            {reviews.map((r) => (
              <div key={r.user} className="rounded-xl border border-border bg-card p-6">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-foreground">{r.user}</span>
                    <div className="flex">{[...Array(5)].map((_, i) => <Star key={i} className={`h-3 w-3 ${i < r.rating ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
                  </div>
                  <span className="text-xs text-muted-foreground">{r.date}</span>
                </div>
                <p className="text-sm text-muted-foreground">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CustomerLayout>
  );
};

export default ProductDetail;
