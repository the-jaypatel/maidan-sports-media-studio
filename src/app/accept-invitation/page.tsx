"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { Badge, Button, Card, Input } from "@/components/ui/primitives";
import { ROLE_LABELS } from "@/lib/rbac";
import type { UserRole } from "@/types";

function AcceptInvitationContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token") || "";

  const [invite, setInvite] = useState<{
    email: string;
    fullName: string;
    role: UserRole;
    expiresAt: string;
  } | null>(null);
  const [fullName, setFullName] = useState("");
  const [department, setDepartment] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("No invitation token provided.");
      setLoading(false);
      return;
    }

    async function loadInvite() {
      try {
        const res = await fetch(
          `/api/auth/invite/accept?token=${encodeURIComponent(token)}`
        );
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Invalid invitation.");
        } else {
          setInvite(data.invitation);
          setFullName(data.invitation.fullName || "");
        }
      } catch {
        setError("Failed to verify invitation.");
      } finally {
        setLoading(false);
      }
    }
    loadInvite();
  }, [token]);

  async function handleAccept(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/invite/accept", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          fullName,
          department,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not accept invitation.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error while activating account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 sm:p-8">
        {loading ? (
          <p className="text-sm text-zinc-400 text-center py-8">
            Verifying invitation token...
          </p>
        ) : !invite ? (
          <div className="text-center py-6">
            <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
            <h1 className="font-display text-2xl font-bold text-white uppercase">
              Invitation Unavailable
            </h1>
            <p className="mt-2 text-sm text-zinc-400">{error}</p>
            <Link href="/login" className="mt-5 inline-block">
              <Button variant="secondary">Go to Sign In</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleAccept} className="space-y-4">
            <Badge variant="orange">
              ASSIGNED ROLE: {ROLE_LABELS[invite.role]}
            </Badge>
            <h1 className="font-display text-3xl font-extrabold uppercase text-white">
              Accept Invitation
            </h1>
            <p className="text-sm text-zinc-400">
              Complete your profile and create a password for{" "}
              <span className="text-[#FF7A47] font-medium">{invite.email}</span>.
            </p>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Full Name
              </label>
              <Input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Department / Team
              </label>
              <Input
                required
                placeholder="CSPIT — Media Team"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Create Password
              </label>
              <Input
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Confirm Password
              </label>
              <Input
                type="password"
                required
                minLength={8}
                placeholder="Re-enter password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
                {error}
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full" size="lg">
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? "Activating..." : "Create Account & Enter Studio"}
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090B] flex items-center justify-center text-sm text-zinc-400">
          Loading invitation...
        </div>
      }
    >
      <AcceptInvitationContent />
    </Suspense>
  );
}
