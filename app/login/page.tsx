"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/auth")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          router.replace("/account");
        }
      })
      .catch(() => {});
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          name: mode === "signup" ? name : undefined,
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to continue.");
        return;
      }
      router.push("/account");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF9F6] text-[#231D1A] pb-20 lg:pb-0">
      <header className="border-b border-[#EDE6DF] bg-white">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8 h-16 flex items-center justify-center lg:justify-between">
          <Link
            href="/"
            className="hidden lg:inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-[#5C5049] hover:text-[#93452B] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Store</span>
          </Link>
          <Link
            href="/"
            className="text-xl font-semibold tracking-[0.18em] text-[#231D1A]"
          >
            SOLÈNE
          </Link>
          <div className="hidden lg:block w-24" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#E7DFD7] p-8">
          <div className="flex border-b border-[#EDE6DF] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 pb-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors ${
                mode === "login"
                  ? "border-[#93452B] text-[#93452B]"
                  : "border-transparent text-[#6E625B] hover:text-[#231D1A]"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("signup");
                setError("");
              }}
              className={`flex-1 pb-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors ${
                mode === "signup"
                  ? "border-[#93452B] text-[#93452B]"
                  : "border-transparent text-[#6E625B] hover:text-[#231D1A]"
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-2xl font-semibold text-[#231D1A]">
            {mode === "login" ? "Welcome Back" : "Join Solène"}
          </h1>
          <p className="mt-1 text-xs text-[#6E625B]">
            {mode === "login"
              ? "Sign in to view your saved pieces, bag, and profile details."
              : "Create a customer account to save favorites and manage your profile."}
          </p>

          {error && (
            <div className="mt-4 bg-[#93452B]/10 border border-[#93452B]/30 px-3.5 py-2.5 text-xs text-[#93452B]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#5C5049] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Lin"
                  className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3.5 py-2.5 text-sm text-[#231D1A] focus:border-[#93452B] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#5C5049] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3.5 py-2.5 text-sm text-[#231D1A] focus:border-[#93452B] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#5C5049] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full border border-[#D8CEC4] bg-[#FBF9F6] px-3.5 py-2.5 text-sm text-[#231D1A] focus:border-[#93452B] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#93452B] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:bg-[#7A3721] transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
