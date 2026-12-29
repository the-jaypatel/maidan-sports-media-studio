"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [errorCode, setErrorCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [missingConfig, setMissingConfig] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/auth/config")
      .then((r) => r.json())
      .then((d) => {
        if (!d.configured && Array.isArray(d.missing)) {
          setMissingConfig(d.missing);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!urlError) return;
    if (urlError === "account_rejected") {
      setError(
        "Your registration request was rejected by a Super Admin. You cannot access MAIDAN Media Studio."
      );
      setErrorCode("REJECTED");
    } else if (urlError === "account_suspended") {
      setError("Your account is suspended. Contact a Super Admin.");
      setErrorCode("SUSPENDED");
    } else if (urlError === "verification_link_invalid_or_expired") {
      setError(
        "Your email verification link is invalid or has expired. Please request a new link or register again."
      );
    } else {
      setError(urlError);
    }
  }, [urlError]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setErrorCode("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
        setErrorCode(data.code || "");
        return;
      }
      const role = data.user?.role;
      const dest =
        role === "CLUB_MEMBER"
          ? "/spoural"
          : role === "MEDIA_MEMBER"
          ? "/media"
          : "/dashboard";
      router.push(dest);
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] flex flex-col lg:flex-row">
      {/* Left Hero Panel */}
      <div className="relative lg:w-[54%] p-8 sm:p-12 lg:p-16 flex flex-col justify-between overflow-hidden border-b lg:border-b-0 lg:border-r border-zinc-800/80">
        <div
          className="pointer-events-none absolute -top-32 -left-32 h-[500px] w-[500px] rounded-full opacity-25 blur-3xl"
          style={{
            background: "radial-gradient(circle, #FF5A1F 0%, transparent 70%)",
          }}
        />

        <div className="relative z-10 space-y-6">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:border-[#FF5A1F]/60 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#FF5A1F]" />
              Back to Home
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5A1F] text-zinc-950 font-display text-3xl font-extrabold shadow-[0_0_30px_rgba(255,90,31,0.4)]">
              M
            </div>
            <div>
              <div className="font-display text-2xl font-extrabold tracking-wider text-white">
                MAIDAN SPORTS CLUB
              </div>
              <div className="text-xs font-semibold tracking-[0.22em] text-[#FF7A47] uppercase">
                AIML DEPARTMENT • MEDIA STUDIO
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 my-12 lg:my-0 max-w-xl">
          <Badge variant="orange" className="mb-5">
            <Sparkles className="h-3 w-3" />
            OFFICIAL CLUB MEDIA PLATFORM
          </Badge>
          <h1 className="font-display text-5xl sm:text-7xl font-extrabold tracking-tight text-white leading-[0.95] uppercase">
            Capture.
            <br />
            <span className="text-[#FF5A1F]">Create.</span>
            <br />
            Celebrate.
          </h1>
          <p className="mt-6 text-base sm:text-lg text-zinc-400 leading-relaxed">
            The official sports photography, 4K highlight video, event gallery, and
            social design studio for MAIDAN SPORTS CLUB — The Sports Club of the AIML Department. Protected by
            Supabase authentication and Super Admin approval.
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-6 text-xs text-zinc-500">
          <span className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#FF5A1F]" />
            Supabase Auth & RLS Protected
          </span>
          <span className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#FF5A1F]" />
            Admin-Approved Membership
          </span>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="flex-1 p-6 sm:p-12 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-md space-y-5">
          {missingConfig.length > 0 && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-950/40 p-4 text-xs text-amber-200 space-y-1.5">
              <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Supabase Configuration Required
              </div>
              <p className="text-amber-200/85">
                Authentication is disabled until these environment variables are
                configured in <code className="text-white">.env.local</code>:
              </p>
              <ul className="list-disc list-inside font-mono text-[11px] text-amber-100">
                {missingConfig.map((key) => (
                  <li key={key}>{key}</li>
                ))}
              </ul>
            </div>
          )}

          <Card className="p-6 sm:p-8">
            {/* Top Mode Switcher */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#0B0B0E] p-1 border border-zinc-800/80 mb-6">
              <div className="rounded-lg bg-[#FF5A1F] text-zinc-950 text-center py-2 text-xs font-bold uppercase tracking-wider">
                Login
              </div>
              <Link
                href="/register"
                className="rounded-lg text-zinc-400 hover:text-white text-center py-2 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Create Account
              </Link>
            </div>

            <h2 className="font-display text-3xl font-extrabold uppercase text-white">
              Member Sign In
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Sign in with your approved MAIDAN Sports Club account.
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Club Email
                </label>
                <Input
                  type="email"
                  required
                  placeholder="name@aimldept.org"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Password
                  </label>
                  <Link
                    href="/reset-password"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7A47] hover:text-[#FF5A1F]"
                  >
                    <KeyRound className="h-3 w-3" />
                    Forgot Password?
                  </Link>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-zinc-500 hover:text-zinc-200 cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-start gap-2 ${
                    errorCode === "PENDING_APPROVAL"
                      ? "border-amber-500/40 bg-amber-950/40 text-amber-200"
                      : "border-red-500/40 bg-red-950/50 text-red-200"
                  }`}
                >
                  {errorCode === "PENDING_APPROVAL" && (
                    <Clock className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
                  )}
                  <span>{error}</span>
                </div>
              )}

              <Button
                type="submit"
                disabled={loading || missingConfig.length > 0}
                className="w-full"
                size="lg"
              >
                {loading ? "Signing in..." : "Enter Media Studio"}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            <div className="mt-6 pt-5 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-zinc-500">New to Maidan Studio?</span>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 font-semibold text-[#FF7A47] hover:text-[#FF5A1F]"
              >
                <UserPlus className="h-3.5 w-3.5" />
                Create Account
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090B] flex items-center justify-center text-sm text-zinc-400">
          Loading...
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
