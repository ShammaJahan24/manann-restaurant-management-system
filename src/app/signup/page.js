
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  UtensilsCrossed,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ChefHat,
  User,
  BriefcaseBusiness,
  Loader2,
  UserPlus,
} from "lucide-react";

import { useAuth } from "@/src/context/AuthContext";
import { getHomeRoute, ROLES } from "@/src/services/authService";

export default function SignupPage() {
  const router = useRouter();
  const { signUp, ready } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSignup = (e) => {
    e.preventDefault();
    setError("");

    if (
      !name.trim() ||
      !email.trim() ||
      !role ||
      !password ||
      !confirmPassword
    ) {
      setError("Please complete all fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      const user = signUp({
        name,
        email,
        password,
        role,
      });

      router.replace(getHomeRoute(user.role));
      router.refresh();

    } catch (err) {
      setError(err.message || "Registration failed.");
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F7F3]">
        <Loader2 className="h-10 w-10 animate-spin text-[#F06449]" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen bg-[#F8F7F3]">

      {/* LEFT BRANDING SECTION */}

      <section className="relative hidden w-1/2 overflow-hidden lg:flex lg:flex-col lg:justify-between">

        {/* Background Image */}
        <div
          className="absolute inset-0 animate-restaurant-zoom bg-cover bg-center"
          style={{
            backgroundImage:
              "url('/images/restaurant-interior.jpg')",
          }}
        />

        {/* Dark Overlay */}
        <div className="absolute inset-0 bg-[#263238]/85" />

        <div className="absolute inset-0 bg-gradient-to-br from-[#263238]/70 via-transparent to-[#263238]/95" />

        {/* Decorative Lights */}
        <div className="absolute -right-32 -top-32 h-96 w-96 animate-pulse rounded-full bg-[#F06449]/20 blur-3xl" />

        <div className="absolute -bottom-40 -left-20 h-96 w-96 animate-pulse rounded-full bg-[#E98570]/20 blur-3xl" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3 p-12 animate-fade-in">

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#F06449] to-[#E98570] text-white shadow-lg">
            <UtensilsCrossed size={25} />
          </div>

          <div>
            <h1 className="text-xl font-bold text-white">
              Mannan
            </h1>

            <p className="text-[10px] tracking-[0.2em] text-gray-300">
              RESTAURANT MANAGEMENT
            </p>
          </div>
        </div>

        {/* Branding Content */}
        <div className="relative z-10 max-w-lg px-12 animate-slide-up">

          <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md">
            <ChefHat size={34} className="text-[#F06449]" />
          </div>

          <h2 className="text-4xl font-bold leading-tight text-white">
            Be part of our team.

            <span className="mt-2 block text-[#F28A75]">
              Let&apos;s grow together.
            </span>
          </h2>

          <p className="mt-6 max-w-md text-sm leading-7 text-gray-300">
            Join Mannan Restaurant Management and help us
            deliver excellent service through smart restaurant
            operations.
          </p>

          <div className="mt-10 grid grid-cols-3 gap-4">

            {[
              ["01", "Smart POS"],
              ["02", "Teamwork"],
              ["03", "Quality Service"],
            ].map(([number, label]) => (
              <div
                key={number}
                className="border-l-2 border-[#F06449] pl-3 transition-all duration-300 hover:translate-x-2"
              >
                <p className="text-xs font-bold text-[#F28A75]">
                  {number}
                </p>

                <p className="mt-1 text-xs text-gray-200">
                  {label}
                </p>
              </div>
            ))}

          </div>
        </div>

        <p className="relative z-10 p-12 text-xs text-gray-300">
          © 2026 Mannan Restaurant. All rights reserved.
        </p>

      </section>

      {/* RIGHT SIGNUP SECTION */}

      <section className="flex w-full items-center justify-center px-6 py-10 lg:w-1/2">

        <div className="w-full max-w-md animate-form-entrance">

          {/* Mobile Logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#F06449] to-[#E98570] text-white">
              <UtensilsCrossed size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-[#263238]">
                Mannan
              </h1>

              <p className="text-[9px] tracking-widest text-gray-400">
                RESTAURANT MANAGEMENT
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-7">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F06449]/10 px-4 py-2 text-xs font-semibold text-[#F06449]">
              <UserPlus size={14} />
              Join Our Team
            </div>

            <h2 className="text-3xl font-bold text-[#263238]">
              Create your account
            </h2>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Enter your details to join the Mannan Restaurant team.
            </p>

          </div>

          {/* Form */}
          <form onSubmit={handleSignup} className="space-y-4">

            {/* Full Name */}
            <div className="group">

              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Full Name
              </label>

              <div className="relative">

                <User
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F06449]"
                />

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm text-[#263238] outline-none transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />

              </div>
            </div>

            {/* Email */}
            <div className="group">

              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Email Address
              </label>

              <div className="relative">

                <Mail
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F06449]"
                />

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-sm text-[#263238] outline-none transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />

              </div>
            </div>

            {/* Role */}
            <div className="group">

              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Select Your Role
              </label>

              <div className="relative">

                <BriefcaseBusiness
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F06449]"
                />

                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-10 text-sm text-[#263238] outline-none transition-all duration-300 hover:border-gray-300 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                >
                  <option value="" disabled>
                    Choose your position
                  </option>

                  <option value={ROLES.MANAGER}>
                    Manager
                  </option>

                  <option value={ROLES.CASHIER}>
                    Cashier / Counter Staff
                  </option>

                  <option value={ROLES.WAITER}>
                    Waiter / Service Staff
                  </option>

                  <option value={ROLES.KITCHEN}>
                    Kitchen Staff
                  </option>

                </select>

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-gray-400">
                  ▼
                </span>

              </div>
            </div>

            {/* Password */}
            <div className="group">

              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F06449]"
                />

                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-12 text-sm text-[#263238] outline-none transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#F06449]"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Confirm Password */}
            <div className="group">

              <label className="mb-2 block text-sm font-semibold text-[#263238]">
                Confirm Password
              </label>

              <div className="relative">

                <Lock
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors group-focus-within:text-[#F06449]"
                />

                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-12 text-sm text-[#263238] outline-none transition-all duration-300 placeholder:text-gray-400 hover:border-gray-300 focus:border-[#F06449] focus:ring-4 focus:ring-[#F06449]/10"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors hover:text-[#F06449]"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="animate-shake rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Signup Button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-gradient-to-r from-[#F06449] to-[#E98570] py-4 text-sm font-bold text-white shadow-lg shadow-[#F06449]/20 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#F06449]/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account

                  <ArrowRight
                    size={18}
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </>
              )}
            </button>

          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">

            <p className="text-sm text-gray-500">
              Already have an account?
            </p>

            <Link
              href="/login"
              className="mt-3 inline-flex items-center gap-2 font-semibold text-[#F06449] transition-all duration-300 hover:gap-3 hover:text-[#E98570]"
            >
              Sign In
              <ArrowRight size={16} />
            </Link>

          </div>

          {/* Footer */}
          <div className="my-7 flex items-center gap-4">

            <div className="h-px flex-1 bg-gray-200" />

            <span className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
              Secure Registration
            </span>

            <div className="h-px flex-1 bg-gray-200" />

          </div>

          <p className="text-center text-xs text-gray-400">
            © 2026 Mannan Restaurant. All rights reserved.
          </p>

        </div>
      </section>
    </main>
  );
}
