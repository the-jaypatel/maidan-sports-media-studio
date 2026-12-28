import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getEventsFromDb } from "@/lib/db";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().min(3),
  sport: z.string().min(2),
  sportId: z.string().optional(),
  eventDate: z.string().min(4),
  venue: z.string().min(2),
  description: z.string().optional(),
  coverUrl: z.string().optional(),
  isPublicToClub: z.boolean().default(true),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const sport = req.nextUrl.searchParams.get("sport");
  const events = await getEventsFromDb(sport);
  return NextResponse.json({ events });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can create events." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = eventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide valid event details." },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    if (!admin) {
      return NextResponse.json(
        { error: "Supabase admin client unavailable." },
        { status: 503 }
      );
    }

    const slug = `${slugify(parsed.data.title)}-${Date.now().toString().slice(-4)}`;
    const { data: inserted, error } = await admin
      .from("events")
      .insert({
        title: parsed.data.title.trim(),
        slug,
        sport: parsed.data.sport.trim(),
        sport_id: parsed.data.sportId || null,
        event_date: parsed.data.eventDate,
        venue: parsed.data.venue.trim(),
        description: parsed.data.description?.trim() || "",
        cover_url: parsed.data.coverUrl || null,
        is_public_to_club: parsed.data.isPublicToClub,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to create event." },
        { status: 500 }
      );
    }

    const evt = {
      id: inserted.id,
      title: inserted.title,
      slug: inserted.slug,
      sport: inserted.sport,
      sportId: inserted.sport_id ?? undefined,
      eventDate: inserted.event_date,
      venue: inserted.venue,
      description: inserted.description || "",
      coverUrl: inserted.cover_url ?? undefined,
      isPublicToClub: inserted.is_public_to_club,
      mediaCount: 0,
      createdBy: inserted.created_by || user.id,
      createdAt: inserted.created_at,
    };

    await writeSupabaseAuditLog({
      actor: user,
      action: "EVENT_CREATE",
      targetType: "EVENT",
      targetId: evt.id,
      targetName: evt.title,
      details: { sport: evt.sport, venue: evt.venue },
    });

    return NextResponse.json({ event: evt }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Invalid event payload." },
      { status: 400 }
    );
  }
}
