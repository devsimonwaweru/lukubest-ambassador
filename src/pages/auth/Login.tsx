import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Phone, Lock, ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";

const Login: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phone || !password) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);

    const result = await login(phone, password);

    setIsLoading(false);

    if (result.success) {
      toast.success("Login successful!");

      // Get stored user
      const storedUser = localStorage.getItem("currentUser");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (user?.role === "admin") {
        navigate("/admin");
      } else {
        navigate("/ambassador");
      }

    } else {
      toast.error(result.error || "Login failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-red-50 p-4">
      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl">
            <span className="text-white font-bold text-3xl">L</span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Welcome Back
          </h1>

          <p className="text-gray-600 mt-2">
            Sign in to your ambassador account
          </p>
        </div>

        <Card className="shadow-xl border-0">

          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">
              Sign In
            </CardTitle>

            <CardDescription className="text-center">
              Enter your credentials to access your account
            </CardDescription>
          </CardHeader>

          <CardContent>

            <form onSubmit={handleSubmit} className="space-y-4">

              {/* Phone */}
              <div className="space-y-2">

                <Label htmlFor="phone">
                  Phone Number
                </Label>

                <div className="relative">

                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

                  <Input
                    id="phone"
                    type="tel"
                    placeholder="254712345678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="pl-10"
                    required
                  />

                </div>
              </div>

              {/* Password */}
              <div className="space-y-2">

                <Label htmlFor="password">
                  Password
                </Label>

                <div className="relative">

                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />

                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPassword
                      ? <EyeOff className="h-4 w-4" />
                      : <Eye className="h-4 w-4" />
                    }
                  </button>

                </div>
              </div>

              {/* Button */}

              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                disabled={isLoading}
              >

                {isLoading ? (

                  <span className="flex items-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    Signing in...
                  </span>

                ) : (

                  <span className="flex items-center gap-2">
                    Sign In
                    <ArrowRight className="h-4 w-4" />
                  </span>

                )}

              </Button>

            </form>

            {/* Register */}

            <div className="mt-6 text-center">

              <p className="text-sm text-gray-600">

                Don't have an account?{" "}

                <Link
                  to="/register"
                  className="text-orange-600 hover:text-orange-700 font-medium"
                >
                  Register as Ambassador
                </Link>

              </p>

            </div>

            {/* Demo */}

            <div className="mt-6 p-4 bg-gray-50 rounded-lg">

              <p className="text-xs font-medium text-gray-500 uppercase mb-2">
                Demo Credentials
              </p>

              <div className="space-y-1 text-sm text-gray-600">

                <p>
                  <span className="font-medium">Admin:</span>
                  {" "}254712345678 / any password
                </p>

                <p>
                  <span className="font-medium">New user:</span>
                  {" "}Register with any phone
                </p>

              </div>

            </div>

          </CardContent>

        </Card>

        {/* Footer */}

        <p className="text-center text-sm text-gray-500 mt-8">
          © 2026 Lukubest Ventures. All rights reserved.
        </p>

      </div>
    </div>
  );
};

export default Login;