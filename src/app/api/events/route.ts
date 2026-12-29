import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getEventsFromDb } from "@/lib/db";
import { syncEventDriveFolders } from "@/lib/drive-folders";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const eventSchema = z.object({
  title: z.string().trim().min(3, "Event title must be at least 3 characters."),
  sport: z.string().trim().min(2, "Sport category is required."),
  sportId: z.string().optional(),
  eventType: z.enum(["SPORTS", "MEETUP", "OTHER"]).default("SPORTS"),
  eventDate: z
    .string()
    .min(4)
    .refine((val) => !Number.isNaN(Date.parse(val)), {
      message: "Please provide a valid event date.",
    }),
  eventTime: z.string().optional(),
  venue: z.string().trim().min(2, "Venue is required."),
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
        {
          error:
            parsed.error.issues[0]?.message ||
            "Please provide valid event details.",
        },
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
    const combinedDesc = [
      parsed.data.eventTime?.trim()
        ? `Time: ${parsed.data.eventTime.trim()}`
        : "",
      parsed.data.description?.trim() || "",
    ]
      .filter(Boolean)
      .join("\n");

    const basePayload = {
      title: parsed.data.title.trim(),
      slug,
      sport: parsed.data.sport.trim(),
      sport_id: parsed.data.sportId || null,
      event_date: parsed.data.eventDate,
      venue: parsed.data.venue.trim(),
      description: combinedDesc,
      cover_url: parsed.data.coverUrl?.trim() || null,
      is_public_to_club: parsed.data.isPublicToClub,
      created_by: user.id,
    };

    let { data: inserted, error } = await admin
      .from("events")
      .insert({
        ...basePayload,
        event_type: parsed.data.eventType,
      })
      .select("*")
      .single();

    // Schema-resilient fallback if Phase 11 event_type column is not yet applied
    if (error && error.message.includes("event_type")) {
      const retry = await admin
        .from("events")
        .insert(basePayload)
        .select("*")
        .single();
      inserted = retry.data;
      error = retry.error;
    }

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to create event." },
        { status: 500 }
      );
    }

    // Automatically create/reuse Drive folders after event is safely saved; never fail event creation
    let syncRes: {
      synced: boolean;
      eventFolderId: string | null;
      error?: string;
    } = { synced: false, eventFolderId: null };
    try {
      syncRes = await syncEventDriveFolders({
        eventId: inserted.id,
        sport: inserted.sport,
      });
    } catch (syncErr) {
      syncRes = {
        synced: false,
        eventFolderId: null,
        error:
          syncErr instanceof Error
            ? syncErr.message
            : "Drive folder sync deferred.",
      };
    }

    const evt = {
      id: inserted.id,
      title: inserted.title,
      slug: inserted.slug,
      sport: inserted.sport,
      sportId: inserted.sport_id ?? undefined,
      eventType: inserted.event_type ?? parsed.data.eventType,
      eventDate: inserted.event_date,
      venue: inserted.venue,
      description: inserted.description || "",
      coverUrl: inserted.cover_url ?? undefined,
      isPublicToClub: inserted.is_public_to_club,
      mediaCount: 0,
      driveFolderId: syncRes.eventFolderId ?? undefined,
      driveSyncStatus: syncRes.synced ? "SYNCED" : "FAILED",
      driveSyncError: syncRes.error,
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
