import { useEffect, useState } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StatCard from "@/components/dashboard/StatCard";
import { Users, Package, ShoppingCart, DollarSign, TrendingUp, UserCheck } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Badge } from "@/components/ui/badge";

const statusColors: Record<string, string> = {
  Delivered: "bg-success/10 text-success border-success/20",
  Shipped: "bg-info/10 text-info border-info/20",
  Processing: "bg-warning/10 text-warning border-warning/20",
  Pending: "bg-muted text-muted-foreground border-border",
};

const AdminDashboard = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      });
  }, []);

  if (loading) return <DashboardLayout title="Loading..." subtitle="Please wait..." children={undefined} />;

  return (
    <DashboardLayout title="Platform Overview" subtitle="Welcome back, Admin">
      {/* Stats Cards using Real Data */}
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={ShoppingCart} title="Total Orders" value={data.stats.totalOrders.toLocaleString()} change="+540 today" changeType="positive" />
        <StatCard icon={DollarSign} title="Total Revenue" value={`$${(data.stats.totalRevenue / 1000000).toFixed(1)}M`} change="+18% vs last month" changeType="positive" />
        {/* ... add other cards similarly ... */}
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Chart using Real Revenue Data */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card lg:col-span-3">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Monthly Revenue</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={data.revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
              <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickFormatter={(v) => `$${v / 1000}K`} />
              <Tooltip
                contentStyle={{ backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: "0.5rem" }}
                formatter={(value: number) => [`$${value.toLocaleString()}`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* List using Real Recent Orders */}
        <div className="rounded-xl border border-border bg-card p-6 shadow-card lg:col-span-2">
          <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Recent Orders</h3>
          <div className="space-y-4">
            {data.recentOrders.map((order: any) => (
              <div key={order._id} className="flex items-center justify-between rounded-lg border border-border p-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">{order.customer}</p>
                  <p className="text-xs text-muted-foreground">{order.orderId} · {order.vendor}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-foreground">${order.amount}</span>
                  <Badge variant="outline" className={statusColors[order.status]}>
                    {order.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;