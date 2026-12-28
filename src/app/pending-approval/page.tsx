"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Clock, LogOut } from "lucide-react";
import { Badge, Button, Card } from "@/components/ui/primitives";

function PendingApprovalContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const verified = searchParams.get("verified") === "1";

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#09090B] flex items-center justify-center p-6">
      <Card className="w-full max-w-md p-6 sm:p-8 text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto">
          <Clock className="h-7 w-7 text-amber-400" />
        </div>

        <div className="space-y-2">
          <Badge variant="warning">STATUS: PENDING APPROVAL</Badge>
          <h1 className="font-display text-3xl font-extrabold uppercase text-white">
            Waiting for Super Admin Approval
          </h1>
        </div>

        {verified && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3 text-xs text-emerald-200 flex items-center justify-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
            <span>Your email address has been verified!</span>
          </div>
        )}

        <p className="text-sm text-zinc-400 leading-relaxed">
          Your MAIDAN SPORTS CLUB account is registered as a{" "}
          <strong className="text-white">Club Member</strong> and is awaiting
          Super Admin review. Once approved, you can sign in and access the
          Media Library and Event Galleries.
        </p>

        <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link href="/dashboard">
            <Button variant="secondary" className="w-full sm:w-auto">
              Check Approval Status
            </Button>
          </Link>
          <Button
            variant="ghost"
            onClick={handleSignOut}
            className="w-full sm:w-auto"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </Card>
    </div>
  );
}

export default function PendingApprovalPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090B] flex items-center justify-center text-sm text-zinc-400">
          Loading...
        </div>
      }
    >
      <PendingApprovalContent />
    </Suspense>
  );
}
