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
    <div className="min-h-screen flex flex-col bg-[#0D0D0D] text-white pb-20 lg:pb-0">
      <header className="border-b border-[#222222] bg-[#0A0A0A] font-poppins">
        <div className="w-full px-5 sm:px-10 h-[76px] flex items-center justify-center lg:justify-between">
          <Link
            href="/"
            className="hidden lg:inline-flex items-center gap-2 text-sm lg:text-base font-medium uppercase tracking-[0.14em] text-[#CCCCCC] hover:text-[#C89F5D] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store</span>
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2.5 text-2xl sm:text-[26px] font-semibold tracking-[0.18em] text-white uppercase"
          >
            <span className="text-[#C89F5D] text-2xl leading-none">✦</span>
            <span>SOLÈNE <span className="font-normal text-[#C89F5D]">LUXE</span></span>
          </Link>
          <div className="hidden lg:block w-36" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#161616] border border-[#262626] p-8">
          <div className="flex border-b border-[#262626] mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 pb-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors ${
                mode === "login"
                  ? "border-[#C89F5D] text-[#C89F5D]"
                  : "border-transparent text-[#8E8E8E] hover:text-white"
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
                  ? "border-[#C89F5D] text-[#C89F5D]"
                  : "border-transparent text-[#8E8E8E] hover:text-white"
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="text-2xl font-semibold text-white">
            {mode === "login" ? "Welcome Back" : "Join Solène Luxe"}
          </h1>
          <p className="mt-1 text-xs text-[#A3A3A3]">
            {mode === "login"
              ? "Sign in to view your saved pieces, bag, and profile details."
              : "Create a customer account to save favorites and manage your profile."}
          </p>

          {error && (
            <div className="mt-4 bg-[#C89F5D]/15 border border-[#C89F5D]/40 px-3.5 py-2.5 text-xs text-[#E5C68D]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.12em] text-[#CCCCCC] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Lin"
                  className="w-full border border-[#2E2E2E] bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-white focus:border-[#C89F5D] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#CCCCCC] mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-[#2E2E2E] bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-white focus:border-[#C89F5D] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.12em] text-[#CCCCCC] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full border border-[#2E2E2E] bg-[#1A1A1A] px-3.5 py-2.5 text-sm text-white focus:border-[#C89F5D] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#C89F5D] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#0D0D0D] hover:bg-[#D9B477] transition-colors disabled:opacity-60"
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
