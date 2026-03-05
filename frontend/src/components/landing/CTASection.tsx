import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

const CTASection = () => {
  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-hero p-12 text-center sm:p-16"
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,hsl(174,72%,40%,0.15),transparent_50%)]" />
          <div className="relative z-10">
            <h2 className="mb-4 font-display text-3xl font-bold text-primary-foreground sm:text-4xl">
              Ready to Launch Your Marketplace?
            </h2>
            <p className="mx-auto mb-8 max-w-xl text-primary-foreground/70">
              Join thousands of entrepreneurs who trust MultiCart to power their multi-vendor platforms.
            </p>
            <Link to="/register">
              <Button size="lg" className="gap-2 bg-gradient-primary px-8 text-primary-foreground shadow-glow hover:opacity-90">
                Start Your Free Trial <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CTASection;
