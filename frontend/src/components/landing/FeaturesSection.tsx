import { motion } from "framer-motion";
import {
  ShoppingBag,
  BarChart3,
  Users,
  CreditCard,
  Package,
  Shield,
} from "lucide-react";

const features = [
  {
    icon: ShoppingBag,
    title: "Multi-Vendor Storefront",
    description: "Each vendor gets their own storefront with custom branding, product catalog, and analytics.",
  },
  {
    icon: BarChart3,
    title: "Real-Time Analytics",
    description: "Track sales, revenue, commissions, and customer growth with beautiful interactive dashboards.",
  },
  {
    icon: Users,
    title: "Role-Based Access",
    description: "Admin, Vendor, and Customer roles with granular permissions and secure authentication.",
  },
  {
    icon: CreditCard,
    title: "Payment Integration",
    description: "Accept payments via Stripe and Razorpay with automatic commission splitting.",
  },
  {
    icon: Package,
    title: "Order Management",
    description: "End-to-end order tracking, invoice generation, refund handling, and shipping updates.",
  },
  {
    icon: Shield,
    title: "Secure & Scalable",
    description: "Enterprise-grade security with JWT authentication and cloud-native infrastructure.",
  },
];

const FeaturesSection = () => {
  return (
    <section id="features" className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary">
            Features
          </span>
          <h2 className="mb-4 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Everything You Need to Run a Marketplace
          </h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            From vendor onboarding to payment processing, MultiCart handles the complexity so you can focus on growth.
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="group rounded-2xl border border-border bg-card p-8 shadow-card transition-all duration-300 hover:shadow-elevated hover:-translate-y-1"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-gradient-primary group-hover:text-primary-foreground">
                <feature.icon className="h-6 w-6" />
              </div>
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
