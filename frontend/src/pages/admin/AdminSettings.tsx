import { useState, useEffect } from "react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [platformName, setPlatformName] = useState("MultiCart");
  const [supportEmail, setSupportEmail] = useState("support@multicart.com");
  const [currency, setCurrency] = useState("USD");
  const [commissionRate, setCommissionRate] = useState("13");
  const [minPayout, setMinPayout] = useState("50");
  const [notifications, setNotifications] = useState({
    newVendor: true, orderPlaced: true, refundRequested: true, lowStock: true,
  });
  const [stripe, setStripe] = useState(true);
  const [razorpay, setRazorpay] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then(res => res.json())
      .then(data => {
        setPlatformName(data.platformName);
        setSupportEmail(data.supportEmail);
        setCurrency(data.defaultCurrency);
        setCommissionRate(data.globalCommissionRate.toString());
        setMinPayout(data.minPayoutAmount.toString());
        setNotifications(data.notifications);
        setStripe(data.payments.stripe);
        setRazorpay(data.payments.razorpay);
        setLoading(false);
      })
      .catch(err => {
        toast.error("Failed to load settings");
        setLoading(false);
      });
  }, []);

  const save = async () => {
    try {
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          platformName,
          supportEmail,
          defaultCurrency: currency,
          globalCommissionRate: Number(commissionRate),
          minPayoutAmount: Number(minPayout),
          notifications,
          payments: { stripe, razorpay }
        })
      });
      if (res.ok) toast.success("Settings saved successfully!");
    } catch (e) {
      toast.error("Save failed");
    }
  };

  if (loading) return <DashboardLayout title="Loading..." subtitle="Fetching platform settings" children={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>} />;

  return (
    <DashboardLayout title="Settings" subtitle="Platform configuration and preferences">
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">General Settings</h3>
            <div className="space-y-4">
              <div><Label>Platform Name</Label><Input value={platformName} onChange={e => setPlatformName(e.target.value)} className="mt-1" /></div>
              <div><Label>Support Email</Label><Input value={supportEmail} onChange={e => setSupportEmail(e.target.value)} className="mt-1" /></div>
              <div><Label>Default Currency</Label><Input value={currency} onChange={e => setCurrency(e.target.value)} className="mt-1" /></div>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Commission Settings</h3>
            <div className="space-y-4">
              <div><Label>Global Commission Rate (%)</Label><Input type="number" value={commissionRate} onChange={e => setCommissionRate(e.target.value)} className="mt-1" /></div>
              <div><Label>Minimum Payout Amount ($)</Label><Input type="number" value={minPayout} onChange={e => setMinPayout(e.target.value)} className="mt-1" /></div>
            </div>
          </div>
        </div>
        <div className="space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Notifications</h3>
            <div className="space-y-4">
              {Object.entries({ newVendor: "New vendor registration", orderPlaced: "Order placed", refundRequested: "Refund requested", lowStock: "Low stock alerts" }).map(([key, label]) => (
                <div key={key} className="flex items-center justify-between">
                  <Label>{label}</Label>
                  <Switch checked={notifications[key as keyof typeof notifications]} onCheckedChange={val => setNotifications({ ...notifications, [key]: val })} />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl border border-border bg-card p-6 shadow-card">
            <h3 className="mb-4 font-display text-lg font-semibold text-foreground">Payment Integration</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between"><Label>Stripe</Label><Switch checked={stripe} onCheckedChange={setStripe} /></div>
              <div className="flex items-center justify-between"><Label>Razorpay</Label><Switch checked={razorpay} onCheckedChange={setRazorpay} /></div>
            </div>
          </div>
          <Button className="w-full bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90" onClick={save}>Save Settings</Button>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminSettings;
