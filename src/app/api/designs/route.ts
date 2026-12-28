import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { canUseStudio } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const createDesignSchema = z.object({
  title: z.string().trim().min(1).max(160),
  width: z.number().int().min(100).max(4096),
  height: z.number().int().min(100).max(4096),
  aspectRatio: z.string().min(2).max(20).default("4:5"),
  backgroundColor: z.string().min(3).max(30).default("#0B0B0E"),
  fabricJson: z.record(z.string(), z.unknown()),
  thumbnailUrl: z.string().optional(),
  templateId: z.string().optional(),
  eventId: z.string().optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUseStudio(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Studio access is restricted." },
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

  const { data, error } = await admin
    .from("studio_designs")
    .select("*, owner:profiles!owner_id(full_name)")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json(
      { error: "Failed to load saved designs." },
      { status: 500 }
    );
  }

  const designs = (data || []).map((row) => {
    const ownerRel = row.owner as
      | { full_name?: string }
      | { full_name?: string }[]
      | null;
    const ownerName = Array.isArray(ownerRel)
      ? ownerRel[0]?.full_name
      : ownerRel?.full_name;
    return {
      id: row.id,
      title: row.title,
      ownerId: row.owner_id,
      ownerName: ownerName || user.fullName,
      width: row.width,
      height: row.height,
      aspectRatio: row.aspect_ratio,
      backgroundColor: row.background_color,
      fabricJson: row.fabric_json,
      thumbnailUrl: row.thumbnail_url ?? undefined,
      templateId: row.template_id ?? undefined,
      eventId: row.event_id ?? undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  });

  return NextResponse.json({ designs });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canUseStudio(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Media Members and Admins can save designs." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = createDesignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid design payload." },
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

    const { data: inserted, error } = await admin
      .from("studio_designs")
      .insert({
        title: parsed.data.title,
        owner_id: user.id,
        width: parsed.data.width,
        height: parsed.data.height,
        aspect_ratio: parsed.data.aspectRatio,
        background_color: parsed.data.backgroundColor,
        fabric_json: parsed.data.fabricJson,
        thumbnail_url: parsed.data.thumbnailUrl || null,
        template_id: parsed.data.templateId || null,
        event_id: parsed.data.eventId || null,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to save design." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        design: {
          id: inserted.id,
          title: inserted.title,
          ownerId: inserted.owner_id,
          ownerName: user.fullName,
          width: inserted.width,
          height: inserted.height,
          aspectRatio: inserted.aspect_ratio,
          backgroundColor: inserted.background_color,
          fabricJson: inserted.fabric_json,
          thumbnailUrl: inserted.thumbnail_url ?? undefined,
          templateId: inserted.template_id ?? undefined,
          eventId: inserted.event_id ?? undefined,
          createdAt: inserted.created_at,
          updatedAt: inserted.updated_at,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
