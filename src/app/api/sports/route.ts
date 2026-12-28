import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth";
import { getSportsCategoriesFromDb } from "@/lib/db";
import { canCreateOrEditEvents } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

const sportSchema = z.object({
  name: z.string().min(2).max(60),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  const categories = await getSportsCategoriesFromDb();
  return NextResponse.json({ categories });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canCreateOrEditEvents(user.role)) {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only Super Admin and Media Admin can manage sports categories.",
      },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = sportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid sport name." },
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

    const name = parsed.data.name.trim();
    const slug = slugify(name);

    const { data: existing } = await admin
      .from("sports_categories")
      .select("id")
      .eq("slug", slug)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: "This sport category already exists." },
        { status: 409 }
      );
    }

    const { data: inserted, error } = await admin
      .from("sports_categories")
      .insert({
        name,
        slug,
        is_default: false,
        created_by: user.id,
      })
      .select("*")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: error?.message || "Failed to create sport category." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        category: {
          id: inserted.id,
          name: inserted.name,
          slug: inserted.slug,
          isDefault: inserted.is_default,
          createdAt: inserted.created_at,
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
