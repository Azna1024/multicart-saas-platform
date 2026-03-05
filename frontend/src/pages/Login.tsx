import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ShoppingCart, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

const Login = () => {

  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e:any) => {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  };

  const handleLogin = async (e:any) => {

    e.preventDefault();
    setLoading(true);

    try {

      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if(response.ok && data.success){

        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        toast.success("Login successful!");

        // SaaS Role Based Redirect
        if(data.user.role === "admin"){
          navigate("/admin/dashboard");
        }
        else if(data.user.role === "vendor"){
          navigate("/vendor/dashboard");
        }
        else{
          navigate("/shop");
        }

      }else{
        toast.error(data.message || "Login failed");
      }

    }catch(error){
      toast.error("Backend server not running");
    }

    setLoading(false);
  };

  return (

    <div className="flex min-h-screen">

      {/* Left Section */}
      <div className="flex flex-1 flex-col items-center justify-center px-6">

        <div className="w-full max-w-sm">

          <Link to="/" className="mb-8 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary">
              <ShoppingCart className="h-5 w-5 text-primary-foreground"/>
            </div>
            <span className="text-xl font-bold">MultiCart</span>
          </Link>

          <h1 className="text-2xl font-bold mb-2">Welcome Back</h1>
          <p className="text-sm text-muted-foreground mb-8">
            Sign in to your account
          </p>

          <form onSubmit={handleLogin} className="space-y-4">

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-primary text-primary-foreground hover:opacity-90"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2"/>
              ) : "Sign In"}
            </Button>

          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link to="/register" className="text-primary font-medium hover:underline">
              Sign up
            </Link>
          </p>

        </div>
      </div>

      {/* Right Section */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-hero">

        <div className="text-center">

          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-primary shadow-glow">
            <ShoppingCart className="h-10 w-10 text-primary-foreground"/>
          </div>

          <h2 className="text-2xl font-bold text-primary-foreground">
            MultiCart Platform
          </h2>

          <p className="text-primary-foreground/60 mt-2">
            Your Multi-Vendor Marketplace
          </p>

        </div>

      </div>

    </div>

  );
};

export default Login;