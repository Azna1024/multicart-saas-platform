import { Button } from "@/components/ui/button";
import { ArrowRight, Play } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import heroBg from "@/assets/hero-bg.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-screen overflow-hidden pt-16">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={heroBg} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-hero opacity-80" />
      </div>

      <div className="container relative z-10 mx-auto flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center px-4 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm text-primary-foreground/90"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Trusted by 2,000+ vendors worldwide
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mb-6 max-w-4xl font-display text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground sm:text-5xl lg:text-7xl"
        >
          The All-in-One{" "}
          <span className="text-gradient-primary bg-gradient-to-r from-teal-400 to-emerald-400 bg-clip-text text-transparent">
            Multi-Vendor
          </span>{" "}
          Marketplace
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mb-10 max-w-2xl text-lg leading-relaxed text-primary-foreground/70"
        >
          Launch your multi-vendor e-commerce platform in minutes. Manage vendors,
          process orders, track commissions — all from one powerful dashboard.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col items-center gap-4 sm:flex-row"
        >
          <Link to="/register">
            <Button size="lg" className="gap-2 bg-gradient-primary px-8 text-primary-foreground shadow-glow hover:opacity-90">
              Start Free Trial <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-20 grid grid-cols-2 gap-8 sm:grid-cols-4"
        >
          {[
            { value: "10K+", label: "Active Vendors" },
            { value: "500K+", label: "Products Listed" },
            { value: "$50M+", label: "GMV Processed" },
            { value: "99.9%", label: "Uptime" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <div className="font-display text-3xl font-bold text-primary-foreground">{stat.value}</div>
              <div className="mt-1 text-sm text-primary-foreground/50">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
