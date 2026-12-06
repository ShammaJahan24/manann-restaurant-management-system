
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ChefHat,
} from "lucide-react";

import { useAuth } from "@/src/context/AuthContext";
import { getHomeRoute } from "@/src/services/authService";

export default function LoginPage() {
  const router = useRouter();
  const { signIn, ready } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const user = signIn(email, password);

      router.replace(getHomeRoute(user.role));
      router.refresh();
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3]">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#F06449] border-t-transparent" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen bg-[#F8F7F3]">

      {/* Left Branding Section */}
      <section className="relative hidden w-1/2 overflow-hidden bg-[#263238] p-12 text-white lg:flex lg:flex-col lg:justify-between">

        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#F06449]/10 blur-3xl" />
        <div className="absolute -bottom-40 -left-20 h-96 w-96 rounded-full bg-[#E98570]/10 blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#F06449] to-[#E98570] shadow-lg">
            <UtensilsCrossed size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold">Mannan</h1>
            <p className="text-[10px] tracking-[0.2em] text-gray-400">
              RESTAURANT MANAGEMENT
            </p>
          </div>
        </div>

        <div className="relative z-10 max-w-lg">
          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
            <ChefHat size={34} className="text-[#F06449]" />
          </div>

          <h2 className="text-4xl font-bold leading-tight">
            Manage your restaurant.
            <span className="mt-2 block text-[#F28A75]">
              Serve with excellence.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-gray-400">
            Manage orders, kitchen operations, staff, inventory
            and restaurant performance — all in one place.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              ["01", "Smart POS"],
              ["02", "Order Control"],
              ["03", "Team Management"],
            ].map(([number, label]) => (
              <div key={number} className="border-l-2 border-[#F06449] pl-3">
                <p className="text-xs font-bold text-[#F28A75]">{number}</p>
                <p className="mt-1 text-xs text-gray-300">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-gray-500">
          © 2026 Mannan Restaurant. All rights reserved.
        </p>
      </section>

      {/* Login Section */}
      <section className="flex w-full items-center justify-center px-6 py-12 lg:w-1/2">

        <div className="w-full max-w-md">

          {/* Mobile Logo */}
          <div className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#F06449] to-[#E98570] text-white">
              <UtensilsCrossed size={22} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-[#263238]">Mannan</h1>
              <p className="text-[9px] tracking-widest text-gray-400">
                RESTAURANT MANAGEMENT
              </p>
            </div>
          </div>

          <div className="mb-9">
            <div className="mb-4 inline-flex rounded-full bg-[#F06449]/10 px-4 py-2 text-xs font-semibold text-[#F06449]">
              Welcome Back
            </div>

            <h2 className="text-3xl font-bold text-[#263238]">
              Sign in to your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your credentials to access your restaurant dashboard.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-4 text-sm text-[#263238] outline-none transition-all placeholder:text-gray-400 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Password
              </label>

              <div className="relative">
                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-gray-200 bg-white py-3.5 pl-12 pr-12 text-sm text-[#263238] outline-none transition-all placeholder:text-gray-400 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#F06449]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#F06449] to-[#E98570] py-4 text-sm font-bold text-white shadow-lg shadow-[#F06449]/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}

              {!loading && (
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              )}
            </button>

          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-gray-200" />
            <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Secure Access
            </span>
            <div className="h-px flex-1 bg-gray-200" />
          </div>

          <p className="text-center text-xs text-gray-400">
            Authorized restaurant staff only.
          </p>

        </div>
      </section>
    </main>
  );
}
