import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ShoppingCart, Heart, Package, Search, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface CustomerLayoutProps { children: ReactNode; }

const CustomerLayout = ({ children }: CustomerLayoutProps) => {
  const location = useLocation();
  const navLinks = [
    { to: "/shop", label: "Shop" },
    { to: "/orders", label: "My Orders" },
    { to: "/wishlist", label: "Wishlist" },
  ];

  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const user = localStorage.getItem("user");
    setIsAuth(!!user);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
              <ShoppingCart className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold text-foreground">MultiCart</span>
          </Link>
          <div className="hidden items-center gap-6 md:flex">
            {navLinks.map((l) => (
              <Link key={l.to} to={l.to} className={`text-sm font-medium transition-colors ${location.pathname === l.to ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                {l.label}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <Link to="/wishlist"><Button variant="ghost" size="sm" className="relative"><Heart className="h-4 w-4" /></Button></Link>
            <Link to="/cart">
              <Button variant="ghost" size="sm" className="relative">
                <ShoppingCart className="h-4 w-4" />
                <Badge className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary p-0 text-[10px] text-primary-foreground">3</Badge>
              </Button>
            </Link>
            {isAuth ? (
              <Button size="sm" variant="outline" onClick={handleLogout}><LogOut className="mr-1 h-4 w-4" /> Logout</Button>
            ) : (
              <Link to="/login"><Button size="sm" variant="outline"><User className="mr-1 h-4 w-4" /> Account</Button></Link>
            )}
          </div>
        </div>
      </nav>
      {children}
    </div>
  );
};

export default CustomerLayout;
