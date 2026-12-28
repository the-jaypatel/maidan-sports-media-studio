import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { mapDbProfileToUserProfile } from "@/lib/auth";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getSupabaseConfigStatus,
} from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export async function POST(req: NextRequest) {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Supabase authentication is not configured. Missing: ${config.missing.join(", ")}.`,
        missingConfig: config.missing,
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email and password (min 6 characters)." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const supabase = await createSupabaseServerClient();
    const admin = createSupabaseAdminClient();
    if (!supabase || !admin) {
      return NextResponse.json(
        { error: "Supabase client could not be initialized." },
        { status: 503 }
      );
    }

    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({
        email,
        password: parsed.data.password,
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || "Invalid email or password." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select(
        "id, email, full_name, role, status, department, avatar_url, can_manage_members, created_at"
      )
      .eq("id", authData.user.id)
      .maybeSingle();

    if (profileError || !profile) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "No club profile found for this account. Contact a Super Admin.",
        },
        { status: 403 }
      );
    }

    if (profile.status !== "ACTIVE") {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: "Your account is suspended. Contact a Super Admin." },
        { status: 403 }
      );
    }

    return NextResponse.json({ user: mapDbProfileToUserProfile(profile) });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
