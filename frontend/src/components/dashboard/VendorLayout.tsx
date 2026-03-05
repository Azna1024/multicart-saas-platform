import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Package, ShoppingCart, Warehouse, DollarSign, LogOut, ChevronRight, Store,
} from "lucide-react";
import { cn } from "@/lib/utils";

const vendorLinks = [
  { to: "/vendor", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/vendor/products", icon: Package, label: "My Products" },
  { to: "/vendor/orders", icon: ShoppingCart, label: "Customer Orders" },
  { to: "/vendor/inventory", icon: Warehouse, label: "Inventory" },
  { to: "/vendor/earnings", icon: DollarSign, label: "Earnings" },
];

interface VendorLayoutProps { children: ReactNode; title: string; subtitle?: string; }

const VendorLayout = ({ children, title, subtitle }: VendorLayoutProps) => {
  const location = useLocation();
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
        <div className="flex h-16 items-center gap-2 border-b border-sidebar-border px-6">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-accent">
            <Store className="h-4 w-4 text-accent-foreground" />
          </div>
          <span className="font-display text-lg font-bold text-sidebar-primary-foreground">MultiCart</span>
          <span className="ml-auto rounded-md bg-sidebar-accent px-2 py-0.5 text-xs text-sidebar-accent-foreground">Vendor</span>
        </div>
        <nav className="flex-1 space-y-1 p-4">
          {vendorLinks.map((link) => {
            const isActive = location.pathname === link.to;
            return (
              <Link key={link.to} to={link.to} className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                isActive ? "bg-sidebar-primary text-sidebar-primary-foreground" : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}>
                <link.icon className="h-4 w-4" />{link.label}
                {isActive && <ChevronRight className="ml-auto h-4 w-4" />}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-4">
          <button
            onClick={() => {
              localStorage.removeItem("user");
              window.location.href = "/login";
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent"
          >
            <LogOut className="h-4 w-4" />Logout
          </button>
        </div>
      </aside>
      <main className="flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-border bg-background/80 px-6 backdrop-blur-xl">
          <div>
            <h1 className="font-display text-lg font-semibold text-foreground">{title}</h1>
            {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
          </div>
        </header>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
};

export default VendorLayout;
