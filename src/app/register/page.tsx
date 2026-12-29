"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  MailCheck,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [department, setDepartment] = useState("");
  const [sportTeam, setSportTeam] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          password,
          confirmPassword,
          department,
          sportTeam: sportTeam || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
        return;
      }
      setSubmittedEmail(email);
    } catch {
      setError("Network error while creating your account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-[#FF5A1F]/60 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#FF5A1F]" />
            Back to Home
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white"
          >
            Back to Sign In
          </Link>
        </div>

        <Card className="p-6 sm:p-8">
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0B0B0E] p-1 border border-zinc-800/80 mb-6">
            <Link
              href="/login"
              className="rounded-lg text-zinc-400 hover:text-white text-center py-2 text-xs font-bold uppercase tracking-wider transition-colors"
            >
              Login
            </Link>
            <div className="rounded-lg bg-[#FF5A1F] text-zinc-950 text-center py-2 text-xs font-bold uppercase tracking-wider">
              Create Account
            </div>
          </div>

          {submittedEmail ? (
            <div className="py-4 text-center space-y-4">
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <MailCheck className="h-7 w-7 text-emerald-400" />
              </div>
              <Badge variant="orange">EMAIL VERIFICATION REQUIRED</Badge>
              <h1 className="font-display text-3xl font-extrabold uppercase text-white">
                Registration Submitted
              </h1>
              <p className="text-sm text-zinc-300 leading-relaxed">
                We sent a verification link to{" "}
                <span className="text-[#FF7A47] font-semibold">
                  {submittedEmail}
                </span>
                . Please verify your email address.
              </p>
              <div className="rounded-xl border border-zinc-800 bg-[#0B0B0E] p-4 text-left text-xs text-zinc-400 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-zinc-200">
                  <CheckCircle2 className="h-4 w-4 text-[#FF5A1F]" />
                  What happens next?
                </div>
                <p>
                  Your account has been created with{" "}
                  <strong className="text-white">CLUB_MEMBER</strong> role and{" "}
                  <strong className="text-amber-300">PENDING</strong> status. A
                  Super Admin must approve your registration before you can
                  access the dashboard and media library.
                </p>
              </div>
              <Link href="/login" className="inline-block pt-2">
                <Button variant="secondary">Return to Login</Button>
              </Link>
            </div>
          ) : (
            <>
              <Badge variant="orange" className="mb-3">
                MAIDAN SPORTS CLUB • AIML DEPARTMENT
              </Badge>
              <h1 className="font-display text-3xl font-extrabold uppercase text-white">
                Create Member Account
              </h1>
              <p className="mt-1 text-sm text-zinc-400">
                Register as a Club Member. Your account will require email
                verification and Super Admin approval.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Full Name
                  </label>
                  <Input
                    required
                    placeholder="Aarav Patel"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Department
                    </label>
                    <Input
                      required
                      placeholder="CSPIT — CE"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Sport / Team (Optional)
                    </label>
                    <Input
                      placeholder="Cricket / Athletics"
                      value={sportTeam}
                      onChange={(e) => setSportTeam(e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Password
                    </label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={8}
                        placeholder="Min 8 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Confirm Password
                    </label>
                    <div className="relative">
                      <Input
                        type={showConfirm ? "text" : "password"}
                        required
                        minLength={8}
                        placeholder="Re-enter password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pr-10"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                        aria-label={
                          showConfirm ? "Hide password" : "Show password"
                        }
                      >
                        {showConfirm ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800/80 bg-[#0B0B0E] px-3.5 py-2.5 text-[11px] text-zinc-400 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#FF5A1F] shrink-0" />
                  <span>
                    New accounts start as <strong className="text-white">Club Member (Pending)</strong> until approved by a Super Admin.
                  </span>
                </div>

                {error && (
                  <div className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
                    {error}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  <UserPlus className="h-4 w-4" />
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
