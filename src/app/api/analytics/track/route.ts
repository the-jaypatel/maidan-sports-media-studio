import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const trackSchema = z.object({
  type: z.enum(["pageview", "heartbeat"]),
  visitorId: z.string().min(6).max(80),
  sessionId: z.string().min(6).max(80),
  path: z.string().min(1).max(200),
  sport: z.string().max(60).optional(),
  deviceType: z.enum(["MOBILE", "TABLET", "DESKTOP"]),
  referrerSource: z
    .enum(["DIRECT", "SEARCH", "REFERRAL", "OTHER"])
    .default("DIRECT"),
  durationSeconds: z.number().int().min(0).max(14400).default(0),
});

const EXCLUDED_PREFIXES = [
  "/admin",
  "/dashboard",
  "/users",
  "/storage",
  "/studio",
  "/spoural/media-manager",
  "/login",
  "/signin",
];

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = trackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const d = parsed.data;
    if (EXCLUDED_PREFIXES.some((p) => d.path.startsWith(p))) {
      return NextResponse.json({ tracked: false, excluded: true });
    }

    const admin = createSupabaseAdminClient();
    if (!admin) return NextResponse.json({ tracked: false });

    const nowIso = new Date().toISOString();

    // Upsert active session heartbeat & clean expired (>90s) sessions
    await admin.from("analytics_active_sessions").upsert(
      {
        session_id: d.sessionId,
        visitor_id: d.visitorId,
        current_path: d.path,
        device_type: d.deviceType,
        last_seen_at: nowIso,
      },
      { onConflict: "session_id" }
    );

    const expiryIso = new Date(Date.now() - 90 * 1000).toISOString();
    await admin
      .from("analytics_active_sessions")
      .delete()
      .lt("last_seen_at", expiryIso);

    if (d.type === "pageview") {
      // Deduplicate rapid page reloads within 15 seconds for same session+path
      const dedupeIso = new Date(Date.now() - 15 * 1000).toISOString();
      const { data: recent } = await admin
        .from("analytics_page_views")
        .select("id")
        .eq("session_id", d.sessionId)
        .eq("path", d.path)
        .gte("created_at", dedupeIso)
        .limit(1);

      if (!recent || recent.length === 0) {
        await admin.from("analytics_page_views").insert({
          visitor_id: d.visitorId,
          session_id: d.sessionId,
          path: d.path,
          sport: d.sport || null,
          device_type: d.deviceType,
          referrer_source: d.referrerSource,
          duration_seconds: d.durationSeconds,
        });
      }
    }

    return NextResponse.json({ tracked: true });
  } catch {
    return NextResponse.json({ tracked: false }, { status: 400 });
  }
}
