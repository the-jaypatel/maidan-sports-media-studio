import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { getBrandAssetsFromDb } from "@/lib/db";
import { canManageTemplatesAndBranding } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const brandSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2),
  category: z.enum([
    "LOGO",
    "BADGE",
    "WATERMARK",
    "FONT",
    "COLOR_PALETTE",
    "SPONSOR",
    "SPONSOR_PRESET",
  ]),
  value: z.string().min(1),
  previewUrl: z.string().optional(),
  metadata: z.record(z.string(), z.string()).optional(),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const assets = await getBrandAssetsFromDb();
  return NextResponse.json({ assets });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageTemplatesAndBranding(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can update branding.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = brandSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid brand asset payload." },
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

    const now = new Date().toISOString();

    if (parsed.data.id) {
      const { data: updated, error } = await admin
        .from("brand_assets")
        .update({
          name: parsed.data.name,
          category: parsed.data.category,
          value: parsed.data.value,
          preview_url: parsed.data.previewUrl ?? null,
          metadata: parsed.data.metadata ?? {},
          updated_by: user.id,
          updated_at: now,
        })
        .eq("id", parsed.data.id)
        .select("*")
        .single();

      if (!error && updated) {
        return NextResponse.json({
          asset: {
            id: updated.id,
            name: updated.name,
            category: updated.category,
            value: updated.value,
            previewUrl: updated.preview_url ?? undefined,
            metadata: updated.metadata || {},
            updatedBy: updated.updated_by || user.id,
            updatedAt: updated.updated_at,
          },
        });
      }
    }

    const { data: inserted, error } = await admin
      .from("brand_assets")
      .insert({
        name: parsed.data.name,
        category: parsed.data.category,
        value: parsed.data.value,
        preview_url: parsed.data.previewUrl ?? null,
        metadata: parsed.data.metadata ?? {},
        updated_by: user.id,
        updated_at: now,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to save brand asset." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        asset: {
          id: inserted.id,
          name: inserted.name,
          category: inserted.category,
          value: inserted.value,
          previewUrl: inserted.preview_url ?? undefined,
          metadata: inserted.metadata || {},
          updatedBy: inserted.updated_by || user.id,
          updatedAt: inserted.updated_at,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid brand asset payload." },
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
          "Forbidden: Only Super Admin and Media Admin can delete branding or sponsor assets.",
      },
      { status: 403 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Asset id is required." },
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

  const { error } = await admin.from("brand_assets").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
