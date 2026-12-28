import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth";
import { canManageSpouralContent } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageSpouralContent(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can view analytics." },
      { status: 403 }
    );
  }

  const range = req.nextUrl.searchParams.get("range") || "7d";
  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json({ needsMigration: true });
  }

  const now = Date.now();
  const expiryIso = new Date(now - 90 * 1000).toISOString();
  const todayStartIso = new Date(new Date().setHours(0, 0, 0, 0)).toISOString();
  const weekStartIso = new Date(now - 7 * 86400000).toISOString();
  const monthStartIso = new Date(now - 30 * 86400000).toISOString();

  const rangeStartIso =
    range === "today"
      ? todayStartIso
      : range === "30d"
      ? monthStartIso
      : range === "all"
      ? "2020-01-01T00:00:00.000Z"
      : weekStartIso;

  const [viewsRes, activeRes] = await Promise.all([
    admin
      .from("analytics_page_views")
      .select("visitor_id, session_id, path, sport, device_type, referrer_source, duration_seconds, created_at")
      .gte("created_at", rangeStartIso)
      .order("created_at", { ascending: false })
      .limit(5000),
    admin
      .from("analytics_active_sessions")
      .select("session_id, visitor_id")
      .gte("last_seen_at", expiryIso),
  ]);

  if (viewsRes.error || activeRes.error) {
    return NextResponse.json({ needsMigration: true });
  }

  const views = viewsRes.data || [];
  const activeSessions = activeRes.data || [];

  const uniqueVisitors = new Set(views.map((v) => v.visitor_id)).size;
  const uniqueSessions = new Set(views.map((v) => v.session_id)).size;

  const todayViews = views.filter((v) => v.created_at >= todayStartIso);
  const todayVisitors = new Set(todayViews.map((v) => v.visitor_id)).size;
  const weeklyVisitors = new Set(
    views.filter((v) => v.created_at >= weekStartIso).map((v) => v.visitor_id)
  ).size;
  const monthlyVisitors = new Set(
    views.filter((v) => v.created_at >= monthStartIso).map((v) => v.visitor_id)
  ).size;

  const avgPagesPerSession =
    uniqueSessions > 0
      ? Math.round((views.length / uniqueSessions) * 10) / 10
      : 0;

  const durations = views
    .map((v) => Number(v.duration_seconds || 0))
    .filter((d) => d > 0);
  const avgDurationSeconds =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 0;

  const countBy = (keyFn: (v: (typeof views)[number]) => string | null) => {
    const map = new Map<string, number>();
    for (const v of views) {
      const k = keyFn(v);
      if (!k) continue;
      map.set(k, (map.get(k) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  };

  return NextResponse.json({
    needsMigration: false,
    summary: {
      totalPageViews: views.length,
      totalVisitors: uniqueVisitors,
      uniqueVisitors,
      liveActiveVisitors: new Set(activeSessions.map((s) => s.visitor_id)).size,
      todayVisitors,
      todayPageViews: todayViews.length,
      weeklyVisitors,
      monthlyVisitors,
      avgPagesPerSession,
      avgDurationSeconds,
    },
    topPages: countBy((v) => v.path).slice(0, 10),
    popularSports: countBy((v) => v.sport).slice(0, 10),
    devices: countBy((v) => v.device_type),
    sources: countBy((v) => v.referrer_source),
    dailySeries: countBy((v) => v.created_at.slice(0, 10))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(-14),
  });
}
