"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, LogIn, Menu, ShieldCheck, X } from "lucide-react";
import { PublicVisitorTracker } from "@/components/public/PublicVisitorTracker";
import { Badge, Button } from "@/components/ui/primitives";
import type { UserProfile } from "@/types";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Fixtures", href: "/spoural/fixtures" },
  { label: "AIML Tracker", href: "/spoural/aiml" },
  { label: "Cultural", href: "/spoural/cultural" },
  { label: "Live Centre", href: "/spoural/live" },
  { label: "Leaderboard", href: "/spoural/leaderboard" },
  { label: "Results", href: "/spoural/results" },
  { label: "Media", href: "/spoural/media" },
  { label: "Announcements", href: "/spoural/announcements" },
];

export function PublicShell({
  user,
  children,
}: {
  user: UserProfile | null;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const workspaceHref =
    user?.role === "SUPER_ADMIN" || user?.role === "MEDIA_ADMIN"
      ? "/dashboard"
      : user?.role === "MEDIA_MEMBER"
      ? "/media"
      : "/spoural";

  return (
    <div className="min-h-screen flex flex-col bg-[#09090B] text-zinc-100">
      <PublicVisitorTracker />
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#0B0B0F]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF5A1F] text-zinc-950 font-display text-2xl font-extrabold shadow-[0_0_20px_rgba(255,90,31,0.35)]">
              M
            </div>
            <div>
              <div className="font-display text-lg font-extrabold tracking-wider text-white leading-none">
                SPOURAL&apos;27
              </div>
              <div className="text-[9px] font-semibold tracking-[0.16em] text-[#FF7A47] uppercase mt-0.5">
                MAIDAN • AIML DEPT
              </div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/" || pathname === "/spoural"
                  : pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#FF5A1F]/15 text-[#FF7A47]"
                      : "text-zinc-300 hover:bg-zinc-800/60 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Auth / Workspace Action */}
          <div className="flex items-center gap-2">
            {user ? (
              <Link href={workspaceHref} className="hidden sm:block">
                <Button size="sm" variant="secondary">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#FF5A1F]" />
                  {user.role === "CLUB_MEMBER" ? "Student Hub" : "Studio Workspace"}
                </Button>
              </Link>
            ) : (
              <Link href="/signin" className="hidden sm:block">
                <Button size="sm">
                  <LogIn className="h-3.5 w-3.5" />
                  Sign In
                </Button>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle Menu"
              className="lg:hidden rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-200 hover:text-white cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-zinc-800 bg-[#0D0D12] px-4 py-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {NAV_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/" || pathname === "/spoural"
                    : pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-xl px-3 py-2.5 text-xs font-semibold border ${
                      active
                        ? "border-[#FF5A1F]/40 bg-[#FF5A1F]/15 text-[#FF7A47]"
                        : "border-zinc-800 bg-[#121218] text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
            <div className="pt-2 border-t border-zinc-800">
              {user ? (
                <Link
                  href={workspaceHref}
                  onClick={() => setMobileOpen(false)}
                  className="block"
                >
                  <Button className="w-full">
                    Open Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Link
                  href="/signin"
                  onClick={() => setMobileOpen(false)}
                  className="block"
                >
                  <Button className="w-full">
                    <LogIn className="h-4 w-4" />
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>

      {/* Public Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#0B0B0F] mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-zinc-400">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="orange">MAIDAN SPORTS CLUB</Badge>
              <span className="text-zinc-300 font-semibold">
                The Sports Club of the AIML Department
              </span>
            </div>
            <p>
              SPOURAL&apos;27 (29 Dec 2026 – 11 Jan 2027) • Reporting: 9:10 AM–9:30 AM • Match Start: 9:30 AM
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/spoural/fixtures" className="hover:text-white">
              Fixtures
            </Link>
            <Link href="/spoural/leaderboard" className="hover:text-white">
              Leaderboard
            </Link>
            <Link href="/spoural/media" className="hover:text-white">
              Media Wall
            </Link>
            <Link href="/signin" className="text-[#FF7A47] hover:underline">
              Member / Admin Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
