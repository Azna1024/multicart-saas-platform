import { useState, useEffect } from "react";
import VendorLayout from "@/components/dashboard/VendorLayout";
import StatCard from "@/components/dashboard/StatCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DollarSign, TrendingUp, Percent, ArrowDownToLine, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const VendorEarnings = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [withdrawOpen, setWithdrawOpen] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");

  useEffect(() => {
    fetch("/api/vendor/earnings")
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleWithdraw = async () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error("Enter a valid amount");
      return;
    }

    try {
      const res = await fetch("/api/vendor/earnings/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: parseFloat(withdrawAmount) })
      });
      const newPayment = await res.json();

      const formattedPayment = {
        id: newPayment._id.toString().substring(0, 8).toUpperCase(),
        amount: `$${newPayment.amount.toFixed(2)}`,
        commission: "$0.00",
        net: `$${newPayment.net.toFixed(2)}`,
        status: newPayment.status,
        date: new Date(newPayment.date).toISOString().split("T")[0]
      };

      setData({
        ...data,
        payments: [formattedPayment, ...data.payments]
      });

      toast.success(`Withdrawal of $${parseFloat(withdrawAmount).toFixed(2)} requested!`);
      setWithdrawOpen(false);
      setWithdrawAmount("");
    } catch (e) {
      toast.error("Failed to request withdrawal");
    }
  };

  if (loading) return <VendorLayout title="Loading..." subtitle="Please wait..." children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;
  if (!data) return <VendorLayout title="Error" subtitle="Failed to load earnings data" children={null} />;

  return (
    <VendorLayout title="My Earnings" subtitle="Track revenue, commissions, and withdrawals">
      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={DollarSign} title="Total Revenue" value={`$${(data.stats?.totalRevenue || 0).toLocaleString()}`} changeType="positive" />
        <StatCard icon={Percent} title="Commission Paid" value={`$${(data.stats?.commissionPaid || 0).toLocaleString()}`} change={`${data.stats?.rate || 10}% rate`} changeType="neutral" />
        <StatCard icon={TrendingUp} title="Net Earnings" value={`$${(data.stats?.netEarnings || 0).toLocaleString()}`} change="After deductions" changeType="positive" />
        <StatCard icon={ArrowDownToLine} title="Available" value={`$${(data.stats?.available || 0).toLocaleString()}`} change="Ready to withdraw" changeType="positive" />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-display text-lg font-semibold text-foreground">Payment History</h3>
        <Button className="gap-2 bg-gradient-accent text-accent-foreground hover:opacity-90" onClick={() => setWithdrawOpen(true)}>
          <ArrowDownToLine className="h-4 w-4" /> Withdraw
        </Button>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">ID</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Gross</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Commission</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Net</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Status</th>
                <th className="px-6 py-4 text-left font-medium text-muted-foreground">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.payments?.map((p: any) => (
                <tr key={p.id + p.date} className="border-b border-border last:border-0 hover:bg-muted/50">
                  <td className="px-6 py-4 font-medium text-primary">{p.id}</td>
                  <td className="px-6 py-4 text-foreground">{p.amount}</td>
                  <td className="px-6 py-4 text-destructive">{p.commission}</td>
                  <td className="px-6 py-4 font-semibold text-accent">{p.net}</td>
                  <td className="px-6 py-4">
                    <Badge variant="outline" className={
                      p.status === "Paid" ? "bg-success/10 text-success border-success/20" :
                        p.status === "Pending" ? "bg-warning/10 text-warning border-warning/20" :
                          "bg-info/10 text-info border-info/20"
                    }>{p.status}</Badge>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{p.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={withdrawOpen} onOpenChange={setWithdrawOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Request Withdrawal</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Available balance: <span className="font-semibold text-foreground">${(data.stats?.available || 0).toLocaleString()}</span></p>
            <div><Label>Amount ($)</Label><Input type="number" value={withdrawAmount} onChange={e => setWithdrawAmount(e.target.value)} placeholder="Enter amount" className="mt-1" /></div>
            <Button onClick={handleWithdraw} className="w-full bg-gradient-primary text-primary-foreground">Submit Withdrawal Request</Button>
          </div>
        </DialogContent>
      </Dialog>
    </VendorLayout>
  );
};

export default VendorEarnings;
