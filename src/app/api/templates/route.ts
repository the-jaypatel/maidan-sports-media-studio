import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { getTemplatesFromDb } from "@/lib/db";
import { canManageTemplatesAndBranding } from "@/lib/rbac";
import { BUILT_IN_TEMPLATES } from "@/lib/studio-templates";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const templateSchema = z.object({
  name: z.string().min(2),
  category: z.enum([
    "MATCHDAY",
    "MATCH_RESULTS",
    "SCORECARDS",
    "PLAYER_OF_THE_MATCH",
    "STARTING_LINEUPS",
    "TOURNAMENT",
    "FIXTURES",
    "PLAYER_INTRODUCTION",
    "PLAYER_STATISTICS",
    "VICTORY_CELEBRATION",
    "SPORTS_ANNOUNCEMENTS",
    "RECRUITMENT",
    "EVENT_PROMOTION",
    "INSTAGRAM_POSTS",
    "INSTAGRAM_STORIES",
    "REEL_COVERS",
    "SPONSOR_PROMOTIONS",
  ]),
  contentType: z.string().optional(),
  layoutVariation: z.string().optional(),
  resultType: z.string().optional(),
  sport: z.string().optional(),
  description: z.string().optional(),
  aspectRatio: z.string().min(2),
  width: z.number().int().min(100),
  height: z.number().int().min(100),
  fabricJson: z.record(z.string(), z.unknown()),
  previewUrl: z.string().optional(),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const category = req.nextUrl.searchParams.get("category");
  const contentType = req.nextUrl.searchParams.get("contentType");
  const layoutVariation = req.nextUrl.searchParams.get("layoutVariation");
  const resultType = req.nextUrl.searchParams.get("resultType");
  const aspectRatio = req.nextUrl.searchParams.get("aspectRatio");
  const sport = req.nextUrl.searchParams.get("sport");
  const search = (req.nextUrl.searchParams.get("search") || "")
    .trim()
    .toLowerCase();

  const dbTemplates = await getTemplatesFromDb();
  let allTemplates = [...dbTemplates, ...BUILT_IN_TEMPLATES];

  if (category && category !== "ALL") {
    allTemplates = allTemplates.filter((t) => t.category === category);
  }
  if (contentType && contentType !== "ALL") {
    allTemplates = allTemplates.filter((t) => t.contentType === contentType);
  }
  if (layoutVariation && layoutVariation !== "ALL") {
    allTemplates = allTemplates.filter(
      (t) => t.layoutVariation === layoutVariation
    );
  }
  if (resultType && resultType !== "ALL") {
    allTemplates = allTemplates.filter((t) => t.resultType === resultType);
  }
  if (aspectRatio && aspectRatio !== "ALL") {
    allTemplates = allTemplates.filter((t) => t.aspectRatio === aspectRatio);
  }
  if (sport && sport !== "ALL") {
    allTemplates = allTemplates.filter(
      (t) => (t.sport || "").toLowerCase() === sport.toLowerCase()
    );
  }
  if (search) {
    allTemplates = allTemplates.filter(
      (t) =>
        t.name.toLowerCase().includes(search) ||
        (t.description || "").toLowerCase().includes(search) ||
        (t.sport || "").toLowerCase().includes(search) ||
        (t.contentType || "").toLowerCase().includes(search) ||
        (t.layoutVariation || "").toLowerCase().includes(search) ||
        (t.resultType || "").toLowerCase().includes(search) ||
        t.category.toLowerCase().includes(search)
    );
  }

  return NextResponse.json({
    templates: allTemplates,
    total: allTemplates.length,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageTemplatesAndBranding(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can manage shared templates.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = templateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid template payload." },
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
      .from("templates")
      .insert({
        name: parsed.data.name.trim(),
        category: parsed.data.category,
        sport: parsed.data.sport || null,
        description: parsed.data.description || null,
        aspect_ratio: parsed.data.aspectRatio,
        width: parsed.data.width,
        height: parsed.data.height,
        fabric_json: parsed.data.fabricJson,
        preview_url: parsed.data.previewUrl || null,
        created_by: user.id,
        is_active: true,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to save template." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        template: {
          id: inserted.id,
          name: inserted.name,
          category: inserted.category,
          sport: inserted.sport ?? undefined,
          description: inserted.description ?? undefined,
          aspectRatio: inserted.aspect_ratio,
          width: inserted.width,
          height: inserted.height,
          fabricJson: inserted.fabric_json,
          previewUrl: inserted.preview_url || "",
          createdBy: inserted.created_by || user.id,
          isActive: inserted.is_active,
          isBuiltIn: false,
          createdAt: inserted.created_at,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to save template." },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageTemplatesAndBranding(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can delete templates.",
      },
      { status: 403 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Template ID is required." },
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

  await admin.from("templates").delete().eq("id", id);
  return NextResponse.json({ ok: true });
}
