"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  Globe,
  Monitor,
  RefreshCw,
  ShieldAlert,
  Smartphone,
  Users,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import {
  Badge,
  Button,
  Card,
  InfoTile,
  Select,
  Skeleton,
} from "@/components/ui/primitives";
import { canManageSpouralContent } from "@/lib/rbac";

interface AnalyticsPayload {
  needsMigration?: boolean;
  summary?: {
    totalPageViews: number;
    totalVisitors: number;
    uniqueVisitors: number;
    liveActiveVisitors: number;
    todayVisitors: number;
    todayPageViews: number;
    weeklyVisitors: number;
    monthlyVisitors: number;
    avgPagesPerSession: number;
    avgDurationSeconds: number;
  };
  topPages?: { name: string; count: number }[];
  popularSports?: { name: string; count: number }[];
  devices?: { name: string; count: number }[];
  sources?: { name: string; count: number }[];
  dailySeries?: { name: string; count: number }[];
}

export default function AdminAnalyticsPage() {
  const { user } = useSession();
  const [range, setRange] = useState("7d");
  const [data, setData] = useState<AnalyticsPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics?range=${range}`, {
        cache: "no-store",
      });
      if (res.ok) {
        setData(await res.json());
      }
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    loadAnalytics();
    const timer = setInterval(() => {
      if (typeof document === "undefined" || document.visibilityState === "visible") {
        void loadAnalytics();
      }
    }, 30000);
    return () => clearInterval(timer);
  }, [loadAnalytics]);

  if (!user) return null;

  if (!canManageSpouralContent(user.role)) {
    return (
      <Card className="p-10 text-center max-w-lg mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-red-400 mx-auto mb-3" />
        <h1 className="font-display text-2xl font-bold uppercase text-white">
          Restricted Access
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Only Super Admin and Media Admin can view website analytics.
        </p>
      </Card>
    );
  }

  const s = data?.summary;
  const maxDaily = Math.max(
    1,
    ...(data?.dailySeries || []).map((d) => d.count)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            PRIVACY-CONSCIOUS TRAFFIC TELEMETRY
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            Website Analytics
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Anonymous public SPOURAL&apos;27 visitor metrics (admin &amp; studio routes excluded).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="w-36"
          >
            <option value="today">Today</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </Select>
          <Button variant="secondary" onClick={loadAnalytics}>
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {data?.needsMigration ? (
        <Card className="p-6 border-amber-500/30 bg-amber-500/5 text-sm text-amber-200">
          Run{" "}
          <code className="text-white">
            supabase/phase9_sport_management_analytics.sql
          </code>{" "}
          in Supabase SQL Editor to enable persistent website visitor analytics.
        </Card>
      ) : loading && !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : (
        <>
          {/* Live & Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            <InfoTile
              label="Live Active Visitors"
              value={s?.liveActiveVisitors ?? 0}
              icon={<Activity className="h-3.5 w-3.5 text-emerald-400" />}
              accent
            />
            <InfoTile
              label="Total Page Views"
              value={s?.totalPageViews ?? 0}
              icon={<BarChart3 className="h-3.5 w-3.5 text-[#FF5A1F]" />}
            />
            <InfoTile
              label="Unique Visitors"
              value={s?.uniqueVisitors ?? 0}
              icon={<Users className="h-3.5 w-3.5 text-[#FF5A1F]" />}
            />
            <InfoTile label="Today Visitors" value={s?.todayVisitors ?? 0} />
            <InfoTile
              label="Today Page Views"
              value={s?.todayPageViews ?? 0}
            />
            <InfoTile label="Weekly Visitors" value={s?.weeklyVisitors ?? 0} />
            <InfoTile
              label="Monthly Visitors"
              value={s?.monthlyVisitors ?? 0}
            />
            <InfoTile
              label="Avg Pages / Session"
              value={s?.avgPagesPerSession ?? 0}
            />
            <InfoTile
              label="Avg Session (s)"
              value={`${s?.avgDurationSeconds ?? 0}s`}
            />
          </div>

          {/* Visitors Over Time */}
          <Card className="p-5 space-y-4">
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Page Views Over Time
            </h2>
            {(data?.dailySeries || []).length === 0 ? (
              <p className="text-xs text-zinc-500">
                No public traffic recorded in this range yet.
              </p>
            ) : (
              <div className="flex items-end gap-2 h-40 pt-4">
                {(data?.dailySeries || []).map((d) => (
                  <div
                    key={d.name}
                    className="flex-1 flex flex-col items-center gap-1"
                  >
                    <span className="text-[10px] font-bold text-zinc-300">
                      {d.count}
                    </span>
                    <div
                      className="w-full rounded-t-md bg-[#FF5A1F]"
                      style={{
                        height: `${Math.max(
                          6,
                          Math.round((d.count / maxDaily) * 100)
                        )}%`,
                      }}
                    />
                    <span className="text-[9px] text-zinc-500 truncate max-w-full">
                      {d.name.slice(5)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Top Pages, Devices & Sources */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="p-5 space-y-3">
              <h3 className="font-display text-xl font-bold uppercase text-white flex items-center gap-2">
                <Globe className="h-4 w-4 text-[#FF5A1F]" />
                Most Visited Pages
              </h3>
              <div className="space-y-2 text-xs">
                {(data?.topPages || []).map((p) => (
                  <div
                    key={p.name}
                    className="flex justify-between border-b border-zinc-800/70 pb-1.5"
                  >
                    <span className="text-zinc-200 truncate">{p.name}</span>
                    <span className="font-bold text-[#FF7A47]">{p.count}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-display text-xl font-bold uppercase text-white flex items-center gap-2">
                <Smartphone className="h-4 w-4 text-[#FF5A1F]" />
                Device Breakdown
              </h3>
              <div className="space-y-2 text-xs">
                {(data?.devices || []).map((d) => (
                  <div
                    key={d.name}
                    className="flex justify-between border-b border-zinc-800/70 pb-1.5"
                  >
                    <span className="text-zinc-200">{d.name}</span>
                    <span className="font-bold text-white">{d.count}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="font-display text-xl font-bold uppercase text-white flex items-center gap-2">
                <Monitor className="h-4 w-4 text-[#FF5A1F]" />
                Traffic Sources
              </h3>
              <div className="space-y-2 text-xs">
                {(data?.sources || []).map((src) => (
                  <div
                    key={src.name}
                    className="flex justify-between border-b border-zinc-800/70 pb-1.5"
                  >
                    <span className="text-zinc-200">{src.name}</span>
                    <span className="font-bold text-white">{src.count}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
