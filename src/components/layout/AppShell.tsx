"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  FolderKanban,
  HardDrive,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  Palette,
  Radio,
  ShieldCheck,
  Sparkles,
  Trophy,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge } from "@/components/ui/primitives";
import {
  canManageSpouralContent,
  canManageUsers,
  canReviewAndPublishMedia,
  canUploadMedia,
  canUseStudio,
  canViewStorageDetails,
  ROLE_LABELS,
} from "@/lib/rbac";
import { cn, formatBytes } from "@/lib/utils";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  visible: boolean;
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, quota } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return null;

  const navItems: NavItem[] = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, visible: true },
    { label: "Media Library", href: "/media", icon: ImageIcon, visible: true },
    { label: "Events", href: "/events", icon: CalendarDays, visible: true },
    { label: "Fixtures", href: "/fixtures", icon: Trophy, visible: true },
    { label: "SPOURAL'27 Hub", href: "/spoural", icon: Radio, visible: true },
    {
      label: "SPOURAL Media Manager",
      href: "/spoural/media-manager",
      icon: ShieldCheck,
      visible: canReviewAndPublishMedia(user.role),
    },
    {
      label: "Sport Management",
      href: "/admin/spoural/sports",
      icon: Trophy,
      visible: canManageSpouralContent(user.role),
    },
    {
      label: "Schedule Verification",
      href: "/admin/spoural/verification",
      icon: ShieldCheck,
      visible: canManageSpouralContent(user.role),
    },
    {
      label: "Website Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      visible: canManageSpouralContent(user.role),
    },
    {
      label: "Upload Center",
      href: "/upload",
      icon: UploadCloud,
      visible: canUploadMedia(user.role),
    },
    {
      label: "Creative Studio",
      href: "/studio",
      icon: Sparkles,
      visible: canUseStudio(user.role),
    },
    { label: "Templates", href: "/templates", icon: LayoutTemplate, visible: true },
    { label: "Branding", href: "/branding", icon: Palette, visible: true },
    {
      label: "Storage Management",
      href: "/storage",
      icon: HardDrive,
      visible: canViewStorageDetails(user.role),
    },
    {
      label: "User Management",
      href: "/users",
      icon: Users,
      visible: canManageUsers(user),
    },
  ];

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const showStorageWarning =
    quota &&
    canViewStorageDetails(user.role) &&
    quota.warningLevel !== "NONE";

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0D0D11] border-r border-zinc-800/80">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-zinc-800/70">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FF5A1F] text-zinc-950 font-display text-2xl font-extrabold shadow-[0_0_24px_rgba(255,90,31,0.35)] group-hover:scale-105 transition-transform">
            M
          </div>
          <div>
            <div className="font-display text-lg font-extrabold tracking-wider text-white leading-none">
              MAIDAN STUDIO
            </div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#FF7A47] uppercase mt-1">
              AIML DEPARTMENT
            </div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  active
                    ? "bg-[#FF5A1F]/15 text-[#FF7A47] border border-[#FF5A1F]/30 shadow-[inset_0_0_20px_rgba(255,90,31,0.08)]"
                    : "text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-100 border border-transparent"
                )}
              >
                <Icon
                  className={cn(
                    "h-4 w-4 shrink-0",
                    active ? "text-[#FF5A1F]" : "text-zinc-500"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
      </nav>

      {/* Club Storage Meter */}
      {quota && (
        <div className="mx-3 mb-3 rounded-xl border border-zinc-800/80 bg-[#121217] p-3.5">
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="flex items-center gap-1.5 font-semibold text-zinc-300">
              <FolderKanban className="h-3.5 w-3.5 text-[#FF5A1F]" />
              Club Drive Pool
            </span>
            <span
              className={cn(
                "font-bold",
                !quota.configured
                  ? "text-zinc-500"
                  : quota.warningLevel === "EXHAUSTED"
                  ? "text-red-400"
                  : quota.warningLevel === "WARNING_90"
                  ? "text-amber-400"
                  : quota.warningLevel === "WARNING_80"
                  ? "text-yellow-400"
                  : "text-zinc-300"
              )}
            >
              {!quota.configured
                ? "Unconfigured"
                : quota.usagePercent !== null
                ? `${quota.usagePercent}%`
                : "Active"}
            </span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                quota.warningLevel === "EXHAUSTED"
                  ? "bg-red-500"
                  : quota.warningLevel === "WARNING_90"
                  ? "bg-amber-500"
                  : quota.warningLevel === "WARNING_80"
                  ? "bg-yellow-500"
                  : "bg-[#FF5A1F]"
              )}
              style={{
                width: `${
                  quota.usagePercent !== null
                    ? Math.min(100, quota.usagePercent)
                    : 0
                }%`,
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500">
            <span>{formatBytes(quota.usedBytes)} used</span>
            <span>
              {quota.availableBytes !== null
                ? `${formatBytes(quota.availableBytes)} free`
                : quota.configured
                ? "Shared Drive"
                : "Setup required"}
            </span>
          </div>
        </div>
      )}

      {/* User Footer */}
      <div className="border-t border-zinc-800/70 p-3.5">
        <div className="flex items-center justify-between gap-2 rounded-xl bg-[#131318] p-2.5 border border-zinc-800/70">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {user.fullName}
            </p>
            <div className="mt-1 flex items-center gap-1.5">
              <Badge variant="orange" className="text-[10px] px-2 py-0">
                {ROLE_LABELS[user.role]}
              </Badge>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#09090B] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block lg:w-68 lg:shrink-0 sticky top-0 h-screen print:hidden">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Bar */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between border-b border-zinc-800/80 bg-[#0D0D11]/95 backdrop-blur-md px-4 py-3 print:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-2 text-zinc-300 hover:bg-zinc-800"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-extrabold tracking-wider text-white">
            MAIDAN <span className="text-[#FF5A1F]">STUDIO</span>
          </span>
          <Badge variant="orange" className="text-[10px]">
            {ROLE_LABELS[user.role]}
          </Badge>
        </header>

        {/* Admin Storage Threshold Alert Banner */}
        {showStorageWarning && quota && (
          <div
            className={cn(
              "px-4 sm:px-8 py-2.5 text-xs sm:text-sm font-medium flex items-center justify-between gap-3 border-b",
              quota.warningLevel === "EXHAUSTED"
                ? "bg-red-950/70 border-red-500/40 text-red-200"
                : quota.warningLevel === "WARNING_90"
                ? "bg-amber-950/60 border-amber-500/40 text-amber-200"
                : "bg-yellow-950/50 border-yellow-500/35 text-yellow-200"
            )}
          >
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>
                {quota.warningLevel === "EXHAUSTED"
                  ? "Club Google Drive storage is 100% exhausted. All new uploads are blocked until space is freed."
                  : quota.warningLevel === "WARNING_90"
                  ? `Critical Storage Alert: Club Google Drive usage is at ${quota.usagePercent}% (90%+ threshold).`
                  : `Storage Warning: Club Google Drive usage has reached ${quota.usagePercent}% (80%+ threshold).`}
              </span>
            </div>
            <Link
              href="/storage"
              className="shrink-0 underline font-semibold hover:text-white"
            >
              Manage Storage
            </Link>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
