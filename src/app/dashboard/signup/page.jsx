"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserRound, Mail, LockKeyhole, UtensilsCrossed } from "lucide-react";
import { useAuth } from "@/src/context/AuthContext";
import { SIGNUP_ROLES } from "@/src/services/authService";

export default function SignupPage() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: SIGNUP_ROLES[1] });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      signUp(form);
      setSuccess("Account created successfully. You can now sign in.");
      setTimeout(() => router.replace("/login"), 900);
    } catch (err) {
      setError(err.message || "Unable to create account.");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_right,_#E7EFE9,_#F7F5EF_55%,_#F3E9D8)] px-4 py-10">
      <div className="w-full max-w-xl rounded-[28px] bg-white p-7 shadow-2xl shadow-[#234B3E]/10 sm:p-10">
        <div className="mb-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#234B3E] text-white"><UtensilsCrossed /></div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#987B45]">Mannan Restaurant</p>
        <h1 className="mt-2 text-3xl font-bold text-[#203A31]">Create staff account</h1>
        <p className="mt-2 text-sm leading-6 text-gray-500">Choose your assigned role. Administrator access is reserved for the restaurant owner.</p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Full name</span>
            <span className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <UserRound size={18} className="text-gray-400" />
              <input required value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Your full name" className="h-12 w-full outline-none" />
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Email address</span>
            <span className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <Mail size={18} className="text-gray-400" />
              <input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@example.com" className="h-12 w-full outline-none" />
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Password (minimum 8 characters)</span>
            <span className="flex items-center gap-3 rounded-xl border border-gray-200 px-4">
              <LockKeyhole size={18} className="text-gray-400" />
              <input required minLength={8} type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Create a password" className="h-12 w-full outline-none" />
            </span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-gray-700">Staff role</span>
            <select value={form.role} onChange={(e) => update("role", e.target.value)} className="h-12 w-full rounded-xl border border-gray-200 bg-white px-4 text-sm outline-none focus:border-[#527A68]">
              {SIGNUP_ROLES.map((role) => <option key={role} value={role}>{role}</option>)}
            </select>
          </label>

          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-700">{success}</p>}
          <button className="w-full rounded-xl bg-[#234B3E] py-3.5 text-sm font-bold text-white transition hover:bg-[#19392F]">Create account</button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">Already registered? <Link href="/login" className="font-bold text-[#234B3E] hover:underline">Sign in</Link></p>
        <p className="mt-5 rounded-xl bg-[#F7F5EF] p-4 text-xs leading-5 text-gray-500">
          For this frontend demo, new staff accounts are stored in this browser. In production, account creation should require administrator approval and be saved securely on the server.
        </p>
      </div>
    </main>
  );
}
