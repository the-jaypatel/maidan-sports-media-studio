import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth, writeSupabaseAuditLog } from "@/lib/auth";
import { getMediaFromDb } from "@/lib/db";
import { canReviewAndPublishMedia } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";

const reviewPatchSchema = z.object({
  ids: z.array(z.string().uuid()).min(1),
  action: z
    .enum([
      "APPROVE",
      "REJECT",
      "PUBLISH",
      "UNPUBLISH",
      "ARCHIVE",
      "UPDATE_METADATA",
    ])
    .optional(),
  title: z.string().min(1).optional(),
  description: z.string().nullable().optional(),
  sport: z.string().nullable().optional(),
  eventId: z.string().nullable().optional(),
  tags: z.array(z.string()).optional(),
  spouralCollection: z.string().nullable().optional(),
  isFeatured: z.boolean().optional(),
  isCover: z.boolean().optional(),
  reviewNotes: z.string().nullable().optional(),
});

export async function GET(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const scope = req.nextUrl.searchParams.get("scope") || "wall";
  const sport = req.nextUrl.searchParams.get("sport");
  const collection = req.nextUrl.searchParams.get("collection");
  const type = req.nextUrl.searchParams.get("type");
  const date = req.nextUrl.searchParams.get("date");
  const statusFilter = req.nextUrl.searchParams.get("status");

  if (scope === "manager" && !canReviewAndPublishMedia(user.role)) {
    return NextResponse.json(
      { error: "Forbidden: Only Super Admin and Media Admin can access SPOURAL Media Manager." },
      { status: 403 }
    );
  }

  const allItems = await getMediaFromDb({ sport, type });

  const filtered = allItems.filter((item) => {
    const pub = item.publishStatus || "PENDING_REVIEW";

    if (scope === "wall") {
      if (pub !== "PUBLISHED") return false;
    } else if (scope === "my-uploads") {
      if (item.uploadedBy !== user.id) return false;
    } else if (scope === "manager") {
      if (statusFilter && statusFilter !== "ALL" && pub !== statusFilter) {
        return false;
      }
    }

    if (
      collection &&
      collection !== "ALL" &&
      item.spouralCollection !== collection
    ) {
      return false;
    }

    if (date && !item.createdAt.startsWith(date)) {
      return false;
    }

    return true;
  });

  return NextResponse.json({
    items: filtered,
    total: filtered.length,
  });
}

export async function PATCH(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canReviewAndPublishMedia(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can review or publish media.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = reviewPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid media review payload." },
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

    const d = parsed.data;
    const now = new Date().toISOString();
    const updates: Record<string, unknown> = {};

    if (d.action === "APPROVE") {
      updates.publish_status = "APPROVED";
      updates.reviewed_by = user.id;
      updates.reviewed_at = now;
    } else if (d.action === "REJECT") {
      updates.publish_status = "REJECTED";
      updates.reviewed_by = user.id;
      updates.reviewed_at = now;
    } else if (d.action === "PUBLISH") {
      updates.publish_status = "PUBLISHED";
      updates.reviewed_by = user.id;
      updates.reviewed_at = now;
      updates.published_by = user.id;
      updates.published_at = now;
    } else if (d.action === "UNPUBLISH") {
      updates.publish_status = "APPROVED";
      updates.published_at = null;
    } else if (d.action === "ARCHIVE") {
      updates.publish_status = "ARCHIVED";
    }

    if (d.title !== undefined) updates.title = d.title.trim();
    if (d.description !== undefined)
      updates.description = d.description?.trim() || null;
    if (d.sport !== undefined) updates.sport = d.sport || null;
    if (d.eventId !== undefined) updates.event_id = d.eventId || null;
    if (d.tags !== undefined) updates.tags = d.tags;
    if (d.spouralCollection !== undefined)
      updates.spoural_collection = d.spouralCollection?.trim() || null;
    if (d.isFeatured !== undefined) updates.is_featured = d.isFeatured;
    if (d.isCover !== undefined) updates.is_cover = d.isCover;
    if (d.reviewNotes !== undefined)
      updates.review_notes = d.reviewNotes?.trim() || null;

    const { error } = await admin
      .from("media_items")
      .update(updates)
      .in("id", d.ids);

    if (error) {
      return NextResponse.json(
        {
          error:
            error.message.includes("publish_status")
              ? "Please run supabase/phase8_spoural27_expansion_migration.sql in Supabase SQL Editor first."
              : error.message,
        },
        { status: 500 }
      );
    }

    await writeSupabaseAuditLog({
      actor: user,
      action: "UPLOAD",
      targetType: "SPOURAL_MEDIA_REVIEW",
      targetName: `${d.action || "UPDATE_METADATA"} (${d.ids.length} items)`,
      details: { action: d.action, ids: d.ids },
    });

    return NextResponse.json({ updatedCount: d.ids.length });
  } catch {
    return NextResponse.json(
      { error: "Invalid review request payload." },
      { status: 400 }
    );
  }
}
