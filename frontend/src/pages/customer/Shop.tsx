import { useState, useEffect } from "react";
import CustomerLayout from "@/components/customer/CustomerLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Search, Star, ShoppingCart, Heart, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

const categories = ["All", "Electronics", "Fashion", "Home", "Sports", "Books", "Beauty"];

const Shop = () => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sortBy, setSortBy] = useState<"default" | "low" | "high">("default");
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/customer/products")
      .then(res => res.json())
      .then(data => {
        setAllProducts(data);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to fetch products");
        setLoading(false);
      });
  }, []);

  let filtered = allProducts.filter(p =>
    (activeCategory === "All" || p.category === activeCategory) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sortBy === "low") filtered = [...filtered].sort((a, b) => a.price - b.price);
  if (sortBy === "high") filtered = [...filtered].sort((a, b) => b.price - a.price);

  const addToCart = async (product: any) => {
    try {
      await fetch("/api/customer/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ item: { productId: product._id, name: product.name, vendor: product.vendorName, price: product.price, qty: 1, image: product.image } })
      });
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error("Failed to add to cart");
    }
  };

  const addToWishlist = async (product: any) => {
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

  return (
    <CustomerLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="mb-2 font-display text-3xl font-bold text-foreground">Shop Products</h1>
          <p className="text-muted-foreground">Browse from thousands of products across multiple vendors</p>
        </div>
        <div className="mb-8 flex flex-col gap-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search products..." className="pl-10" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button variant="outline" className="gap-2" onClick={() => setSortBy(sortBy === "low" ? "high" : sortBy === "high" ? "default" : "low")}>
            <SlidersHorizontal className="h-4 w-4" /> {sortBy === "low" ? "Price: Low→High" : sortBy === "high" ? "Price: High→Low" : "Sort by Price"}
          </Button>
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <Button key={c} size="sm" variant={c === activeCategory ? "default" : "outline"} onClick={() => setActiveCategory(c)}>{c}</Button>
          ))}
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {loading ? (
            <p className="col-span-full py-12 text-center text-muted-foreground">Loading products...</p>
          ) : filtered.length === 0 ? (
            <p className="col-span-full py-12 text-center text-muted-foreground">No products found.</p>
          ) : (
            filtered.map((p) => (
              <div key={p._id} className="group rounded-xl border border-border bg-card shadow-card transition-shadow hover:shadow-elevated">
                <Link to={`/product/${p._id}`}>
                  <div className="flex h-48 items-center justify-center rounded-t-xl bg-muted/50 text-6xl">{p.image || "📦"}</div>
                </Link>
                <div className="p-4">
                  <Badge variant="secondary" className="mb-2 text-xs">{p.category}</Badge>
                  <Link to={`/product/${p._id}`}><h3 className="font-medium text-foreground transition-colors hover:text-primary">{p.name}</h3></Link>
                  <p className="mt-1 text-xs text-muted-foreground">by {p.vendorName}</p>
                  <div className="mt-2 flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                    <span className="text-sm font-medium text-foreground">{p.rating || 0}</span>
                    <span className="text-xs text-muted-foreground">({p.reviews || 0})</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="text-lg font-bold text-foreground">${p.price}</span>
                      {p.originalPrice && <span className="text-sm text-muted-foreground line-through">${p.originalPrice}</span>}
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => addToWishlist(p)}><Heart className="h-4 w-4" /></Button>
                      <Button size="sm" className="h-8 w-8 p-0" onClick={() => addToCart(p)}><ShoppingCart className="h-3.5 w-3.5" /></Button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </CustomerLayout>
  );
};

export default Shop;
