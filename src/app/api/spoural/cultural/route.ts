import { NextRequest, NextResponse } from "next/server";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getCulturalEventsFromDb } from "@/lib/db";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

export async function GET() {
  const result = await getCulturalEventsFromDb();
  return NextResponse.json({
    events: result.events,
    source: result.source,
    total: result.events.length,
  });
}

export async function PATCH(request: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only administrators can update cultural events." },
      { status: 403 }
    );
  }

  const admin = createSupabaseAdminClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as {
    id?: string;
    status?: string;
    winner?: string;
    resultNotes?: string;
  } | null;

  if (!body?.id) {
    return NextResponse.json({ error: "Event id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (body.status) updates.status = body.status;
  if (body.winner !== undefined) updates.winner = body.winner || null;
  if (body.resultNotes !== undefined) updates.result_notes = body.resultNotes || null;

  const { data, error } = await admin
    .from("cultural_events")
    .update(updates)
    .eq("id", body.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await writeSupabaseAuditLog({
    actor: user,
    action: "CULTURAL_EVENT_UPDATED",
    targetType: "EVENT",
    targetId: body.id,
    targetName: data?.event_name || body.id,
    details: {
      message: `Updated cultural event ${data?.event_name || body.id}`,
    },
  });

  return NextResponse.json({ event: data });
}
