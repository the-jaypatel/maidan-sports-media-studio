"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Send } from "lucide-react";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";

export default function RequestAccessPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [studentOrStaffId, setStudentOrStaffId] = useState("");
  const [department, setDepartment] = useState("");
  const [requestedRole, setRequestedRole] = useState<"CLUB_MEMBER" | "MEDIA_MEMBER">(
    "CLUB_MEMBER"
  );
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          email,
          studentOrStaffId,
          department,
          requestedRole,
          reason,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit request.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Network error while submitting request.");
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
          <Badge variant="orange" className="mb-3">
            AIML DEPARTMENT • MAIDAN SPORTS CLUB
          </Badge>
          <h1 className="font-display text-3xl font-extrabold uppercase text-white">
            Request Studio Access
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Public registration is disabled. Submit your details for
            administrator review.
          </p>

          {submitted ? (
            <div className="mt-8 rounded-2xl border border-emerald-500/30 bg-emerald-950/30 p-6 text-center">
              <CheckCircle2 className="h-10 w-10 text-emerald-400 mx-auto mb-3" />
              <h2 className="font-display text-2xl font-bold text-white uppercase">
                Request Submitted
              </h2>
              <p className="mt-2 text-sm text-zinc-300">
                A Super Admin or authorised Media Admin will review your request
                and activate your account.
              </p>
              <Link href="/login" className="mt-5 inline-block">
                <Button variant="secondary">Return to Sign In</Button>
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Full Name
                  </label>
                  <Input
                    required
                    placeholder="Devansh Joshi"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Student / Staff ID
                  </label>
                  <Input
                    required
                    placeholder="23CE045"
                    value={studentOrStaffId}
                    onChange={(e) => setStudentOrStaffId(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Email Address
                </label>
                <Input
                  type="email"
                  required
                  placeholder="23aiml045@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Institute / Department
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
                    Requested Role
                  </label>
                  <Select
                    value={requestedRole}
                    onChange={(e) =>
                      setRequestedRole(
                        e.target.value as "CLUB_MEMBER" | "MEDIA_MEMBER"
                      )
                    }
                  >
                    <option value="CLUB_MEMBER">Club Member (Browse & Download)</option>
                    <option value="MEDIA_MEMBER">Media Member (Upload & Studio)</option>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                  Reason for Access
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your team, sport, or media role at Maidan Sports Club..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full rounded-xl border border-zinc-800 bg-[#0B0B0E] p-3 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-[#FF5A1F] focus:outline-none"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs text-red-200">
                  {error}
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full" size="lg">
                <Send className="h-4 w-4" />
                {loading ? "Submitting..." : "Submit Access Request"}
              </Button>
            </form>
          )}
        </Card>
      </div>
    </div>
  );
}
