import { useState, useEffect } from "react";
import VendorLayout from "@/components/dashboard/VendorLayout";
import StatCard from "@/components/dashboard/StatCard";
import { Package, ShoppingCart, DollarSign, Clock, TrendingUp, Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const VendorDashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/vendor/dashboard")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <VendorLayout title="Loading..." subtitle="Please wait..." children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;
  if (!data) return <VendorLayout title="Error" subtitle="Failed to load dashboard data" children={null} />;

  return (
    <VendorLayout title="My Business Dashboard" subtitle="Overview of your store performance">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard icon={Package} title="Total Products" value={data.stats.totalProducts.toString()} changeType="neutral" />
        <StatCard icon={ShoppingCart} title="Total Orders" value={data.stats.totalOrders.toLocaleString()} changeType="neutral" />
        <StatCard icon={DollarSign} title="Total Sales" value={`$${(data.stats.totalSales || 0).toLocaleString()}`} changeType="neutral" />
        <StatCard icon={Clock} title="Pending Orders" value={data.stats.pendingOrders.toString()} change="Needs attention" changeType="neutral" />
        <StatCard icon={TrendingUp} title="Net Earnings" value={`$${(data.stats.netEarnings || 0).toLocaleString()}`} change="After commission" changeType="positive" />
      </div>
      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Sales Overview</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data.salesData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v / 1000}K`} />
            <Tooltip contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.5rem" }} formatter={(v: number) => [`$${v.toLocaleString()}`, "Sales"]} />
            <Bar dataKey="sales" fill="hsl(var(--accent))" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </VendorLayout>
  );
};

export default VendorDashboard;
