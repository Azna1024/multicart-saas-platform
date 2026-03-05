import { motion } from "framer-motion";
import { UserPlus, Upload, ShoppingCart, DollarSign } from "lucide-react";

const steps = [
  { icon: UserPlus, title: "Register as Vendor", description: "Sign up and get your vendor account approved by admin." },
  { icon: Upload, title: "Upload Products", description: "Add your products with images, pricing, stock, and discounts." },
  { icon: ShoppingCart, title: "Customers Shop", description: "Customers browse, add to cart, and checkout seamlessly." },
  { icon: DollarSign, title: "Earn & Grow", description: "Track earnings, manage orders, and withdraw your revenue." },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="bg-secondary/50 py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16 text-center"
        >
          <span className="mb-4 inline-block rounded-full bg-accent/10 px-4 py-1.5 text-sm font-medium text-accent">
            How It Works
          </span>
          <h2 className="mb-4 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Get Started in 4 Simple Steps
          </h2>
        </motion.div>

        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative text-center"
            >
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary text-primary-foreground shadow-glow">
                <step.icon className="h-7 w-7" />
              </div>
              <div className="mb-2 text-sm font-bold text-primary">Step {i + 1}</div>
              <h3 className="mb-2 font-display text-lg font-semibold text-foreground">{step.title}</h3>
              <p className="text-sm text-muted-foreground">{step.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
