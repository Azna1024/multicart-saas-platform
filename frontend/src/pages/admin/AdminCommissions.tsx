import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import StatCard from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, Percent, Download, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

const AdminCommissions = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Fetch Commission Data from MongoDB via Backend
  useEffect(() => {
    const fetchCommissions = async () => {
      try {
        const response = await fetch("/api/admin/commissions");
        const json = await response.json();
        setData(json);
      } catch (error) {
        toast.error("Failed to fetch commission data");
      } finally {
        setLoading(false);
      }
    };
    fetchCommissions();
  }, []);

  const exportCSV = () => {
    if (!data || data.commissions.length === 0) return toast.error("No data to export");
    const csv = "Order ID,Vendor,Order Amount,Rate,Commission,Date\n" +
      data.commissions.map((c: any) => `${c.id},${c.vendor},${c.orderAmount},${c.rate},${c.commission},${c.date}`).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "commissions-report.csv"; a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV report downloaded!");
  };

  return (
    <DashboardLayout title="Commission & Revenue" subtitle="Track commissions and export financial reports">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} title="Total Revenue" value={data?.stats?.totalRevenue || "$0"} change="+18%" changeType="positive" />
        <StatCard icon={TrendingUp} title="Total Commission" value={data?.stats?.totalCommission || "$0"} change="+22%" changeType="positive" />
        <StatCard icon={Percent} title="Avg Commission Rate" value={data?.stats?.avgRate || "0%"} change="Stable" changeType="neutral" />
        <StatCard icon={DollarSign} title="This Month" value={data?.stats?.thisMonth || "$0"} change="Target" changeType="positive" />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-foreground">Commission Per Order</h3>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="gap-2" onClick={exportCSV}><Download className="h-4 w-4" /> Export CSV</Button>
          <Button size="sm" variant="outline" className="gap-2" onClick={() => toast.info("PDF feature coming soon")}><FileText className="h-4 w-4" /> PDF Report</Button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex h-40 items-center justify-center"><Loader2 className="animate-spin" /></div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/50">
                  <th className="px-6 py-4 text-left font-medium">Order ID</th>
                  <th className="px-6 py-4 text-left font-medium">Vendor</th>
                  <th className="px-6 py-4 text-left font-medium">Order Amount</th>
                  <th className="px-6 py-4 text-left font-medium">Rate</th>
                  <th className="px-6 py-4 text-left font-medium">Commission</th>
                  <th className="px-6 py-4 text-left font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {data?.commissions?.map((c: any) => (
                  <tr key={c.id} className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-primary">{c.id}</td>
                    <td className="px-6 py-4">{c.vendor}</td>
                    <td className="px-6 py-4">{c.orderAmount}</td>
                    <td className="px-6 py-4"><Badge variant="secondary">{c.rate}</Badge></td>
                    <td className="px-6 py-4 font-semibold text-accent">{c.commission}</td>
                    <td className="px-6 py-4 text-muted-foreground">{c.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminCommissions;