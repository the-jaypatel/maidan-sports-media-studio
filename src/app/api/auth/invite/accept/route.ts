import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  hashInvitationToken,
  mapDbProfileToUserProfile,
  writeSupabaseAuditLog,
} from "@/lib/auth";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getSupabaseConfigStatus,
} from "@/lib/supabase/server";

const acceptSchema = z.object({
  token: z.string().min(16),
  fullName: z.string().min(2).max(120).optional(),
  department: z.string().min(2).max(120).optional(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});

export async function GET(req: NextRequest) {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Supabase is not configured. Missing: ${config.missing.join(", ")}.`,
        missingConfig: config.missing,
      },
      { status: 503 }
    );
  }

  const rawToken = req.nextUrl.searchParams.get("token") || "";
  if (!rawToken) {
    return NextResponse.json(
      { error: "Invitation token is required." },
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

  const tokenHash = hashInvitationToken(rawToken);
  const { data: invite, error } = await admin
    .from("invitations")
    .select("id, email, full_name, role, status, expires_at")
    .eq("token_hash", tokenHash)
    .maybeSingle();

  if (error || !invite) {
    return NextResponse.json(
      { error: "Invitation not found or invalid." },
      { status: 404 }
    );
  }

  if (invite.status !== "PENDING") {
    return NextResponse.json(
      { error: `Invitation is ${invite.status.toLowerCase()}.` },
      { status: 400 }
    );
  }

  if (new Date(invite.expires_at).getTime() < Date.now()) {
    await admin
      .from("invitations")
      .update({ status: "EXPIRED" })
      .eq("id", invite.id);
    return NextResponse.json(
      { error: "Invitation has expired." },
      { status: 400 }
    );
  }

  return NextResponse.json({
    invitation: {
      email: invite.email,
      fullName: invite.full_name,
      role: invite.role,
      expiresAt: invite.expires_at,
    },
  });
}

export async function POST(req: NextRequest) {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return NextResponse.json(
      {
        error: `Supabase is not configured. Missing: ${config.missing.join(", ")}.`,
        missingConfig: config.missing,
      },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const parsed = acceptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Invalid invitation acceptance details.",
        },
        { status: 400 }
      );
    }

    const admin = createSupabaseAdminClient();
    const supabase = await createSupabaseServerClient();
    if (!admin || !supabase) {
      return NextResponse.json(
        { error: "Supabase clients unavailable." },
        { status: 503 }
      );
    }

    const tokenHash = hashInvitationToken(parsed.data.token);
    const { data: invite, error: inviteErr } = await admin
      .from("invitations")
      .select("id, email, full_name, role, status, expires_at")
      .eq("token_hash", tokenHash)
      .maybeSingle();

    if (inviteErr || !invite || invite.status !== "PENDING") {
      return NextResponse.json(
        { error: "Invitation is invalid or has already been used." },
        { status: 400 }
      );
    }

    if (new Date(invite.expires_at).getTime() < Date.now()) {
      await admin
        .from("invitations")
        .update({ status: "EXPIRED" })
        .eq("id", invite.id);
      return NextResponse.json(
        { error: "Invitation has expired." },
        { status: 400 }
      );
    }

    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", invite.email.toLowerCase())
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: "An account for this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    const finalName = (parsed.data.fullName || invite.full_name).trim();
    const finalDept = (parsed.data.department || "AIML Department").trim();

    // Create real Supabase Auth user with email confirmed
    const { data: createdAuth, error: createAuthErr } =
      await admin.auth.admin.createUser({
        email: invite.email.toLowerCase(),
        password: parsed.data.password,
        email_confirm: true,
        user_metadata: { full_name: finalName },
      });

    if (createAuthErr || !createdAuth.user) {
      return NextResponse.json(
        {
          error:
            createAuthErr?.message || "Failed to create authentication user.",
        },
        { status: 400 }
      );
    }

    // Insert profile strictly using the server-stored invitation role
    const { data: profileRow, error: profileErr } = await admin
      .from("profiles")
      .insert({
        id: createdAuth.user.id,
        email: invite.email.toLowerCase(),
        full_name: finalName,
        role: invite.role,
        status: "ACTIVE",
        department: finalDept,
        can_manage_members: invite.role === "SUPER_ADMIN",
      })
      .select(
        "id, email, full_name, role, status, department, avatar_url, can_manage_members, created_at"
      )
      .single();

    if (profileErr || !profileRow) {
      // Rollback auth user if profile creation fails
      await admin.auth.admin.deleteUser(createdAuth.user.id);
      return NextResponse.json(
        { error: "Failed to create user profile." },
        { status: 500 }
      );
    }

    await admin
      .from("invitations")
      .update({
        status: "ACCEPTED",
        accepted_at: new Date().toISOString(),
      })
      .eq("id", invite.id);

    // Sign in so Supabase SSR session cookies are issued
    await supabase.auth.signInWithPassword({
      email: invite.email.toLowerCase(),
      password: parsed.data.password,
    });

    const userProfile = mapDbProfileToUserProfile(profileRow);
    await writeSupabaseAuditLog({
      actor: userProfile,
      action: "INVITE",
      targetType: "USER",
      targetId: userProfile.id,
      targetName: userProfile.email,
      details: { event: "INVITE_ACCEPTED", role: userProfile.role },
    });

    return NextResponse.json({ user: userProfile }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to accept invitation." },
      { status: 400 }
    );
  }
}
