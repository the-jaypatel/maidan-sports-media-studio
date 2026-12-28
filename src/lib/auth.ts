import crypto from "node:crypto";
import { NextResponse } from "next/server";
import type { AuditAction, UserProfile, UserRole } from "@/types";
import {
  createSupabaseAdminClient,
  createSupabaseServerClient,
  getSupabaseConfigStatus,
} from "./supabase/server";

export function hashInvitationToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function mapDbProfileToUserProfile(row: {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  status: "ACTIVE" | "SUSPENDED";
  department?: string | null;
  avatar_url?: string | null;
  can_manage_members: boolean;
  created_at: string;
}): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    status: row.status,
    department: row.department ?? undefined,
    avatarUrl: row.avatar_url ?? undefined,
    canManageMembers: row.can_manage_members,
    createdAt: row.created_at,
  };
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  const status = getSupabaseConfigStatus();
  if (!status.hasClientConfig) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const {
      data: { user: sbUser },
      error,
    } = await supabase.auth.getUser();

    if (error || !sbUser) {
      return null;
    }

    const admin = createSupabaseAdminClient();
    const client = admin ?? supabase;

    const { data: profile, error: profileErr } = await client
      .from("profiles")
      .select(
        "id, email, full_name, role, status, department, avatar_url, can_manage_members, created_at"
      )
      .eq("id", sbUser.id)
      .maybeSingle();

    if (profileErr || !profile) {
      return null;
    }

    if (profile.status !== "ACTIVE") {
      return null;
    }

    return mapDbProfileToUserProfile(profile);
  } catch {
    return null;
  }
}

export async function requireApiAuth(allowedRoles?: UserRole[]): Promise<{
  user: UserProfile | null;
  errorResponse: NextResponse | null;
}> {
  const config = getSupabaseConfigStatus();
  if (!config.configured) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          error: `Supabase is not configured. Missing environment variable(s): ${config.missing.join(", ")}.`,
          missingConfig: config.missing,
        },
        { status: 503 }
      ),
    };
  }

  const user = await getCurrentUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in." },
        { status: 401 }
      ),
    };
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        {
          error: `Forbidden: requires one of [${allowedRoles.join(", ")}].`,
        },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

export async function writeSupabaseAuditLog(params: {
  actor: UserProfile;
  action: AuditAction;
  targetType: string;
  targetId?: string;
  targetName: string;
  details?: Record<string, unknown>;
}): Promise<void> {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin.from("audit_logs").insert({
    actor_id: params.actor.id,
    actor_email: params.actor.email,
    actor_role: params.actor.role,
    action: params.action,
    target_type: params.targetType,
    target_id: params.targetId ?? null,
    target_name: params.targetName,
    details: params.details ?? {},
  });
}
