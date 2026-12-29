import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  hashInvitationToken,
  mapDbProfileToUserProfile,
  requireApiAuth,
  writeSupabaseAuditLog,
} from "@/lib/auth";
import { canManageUsers, canModifyTargetUser } from "@/lib/rbac";
import { createSupabaseAdminClient } from "@/lib/supabase/server";
import type { UserRole } from "@/types";

const inviteSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  role: z.enum(["SUPER_ADMIN", "MEDIA_ADMIN", "MEDIA_MEMBER", "CLUB_MEMBER"]),
});

export async function GET() {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageUsers(user)) {
    return NextResponse.json(
      { error: "Forbidden: You do not have user management permissions." },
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

  const [profilesRes, invitesRes, requestsRes] = await Promise.all([
    admin
      .from("profiles")
      .select(
        "id, email, full_name, role, status, department, sport_team, avatar_url, can_manage_members, reviewed_by, reviewed_at, created_at"
      )
      .order("created_at", { ascending: false }),
    admin
      .from("invitations")
      .select(
        "id, email, full_name, role, invited_by, status, expires_at, created_at, inviter:profiles!invited_by(full_name)"
      )
      .order("created_at", { ascending: false }),
    admin
      .from("access_requests")
      .select(
        "id, email, full_name, student_or_staff_id, department, reason, requested_role, status, reviewed_by, reviewed_at, created_at"
      )
      .order("created_at", { ascending: false }),
  ]);

  if (profilesRes.error || invitesRes.error || requestsRes.error) {
    return NextResponse.json(
      { error: "Failed to load user management records from Supabase." },
      { status: 500 }
    );
  }

  const users = (profilesRes.data || []).map(mapDbProfileToUserProfile);

  const invitations = (invitesRes.data || []).map((row) => {
    const inviterRel = row.inviter as
      | { full_name?: string }
      | { full_name?: string }[]
      | null;
    const inviterName = Array.isArray(inviterRel)
      ? inviterRel[0]?.full_name
      : inviterRel?.full_name;
    return {
      id: row.id,
      email: row.email,
      fullName: row.full_name,
      role: row.role as UserRole,
      token: "",
      invitedBy: row.invited_by || "",
      invitedByName: inviterName || "Administrator",
      status: row.status,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    };
  });

  const accessRequests = (requestsRes.data || []).map((r) => ({
    id: r.id,
    email: r.email,
    fullName: r.full_name,
    studentOrStaffId: r.student_or_staff_id,
    department: r.department,
    reason: r.reason,
    requestedRole: r.requested_role as UserRole,
    status: r.status,
    reviewedBy: r.reviewed_by ?? undefined,
    reviewedAt: r.reviewed_at ?? undefined,
    createdAt: r.created_at,
  }));

  const stats = {
    totalMembers: users.length,
    superAdminCount: users.filter((u) => u.role === "SUPER_ADMIN").length,
    mediaAdminCount: users.filter((u) => u.role === "MEDIA_ADMIN").length,
    mediaMemberCount: users.filter((u) => u.role === "MEDIA_MEMBER").length,
    clubMemberCount: users.filter((u) => u.role === "CLUB_MEMBER").length,
    pendingInvitations: invitations.filter((i) => i.status === "PENDING").length,
    pendingRequests: accessRequests.filter((r) => r.status === "PENDING").length,
  };

  return NextResponse.json({
    users,
    invitations,
    accessRequests,
    stats,
  });
}

export async function POST(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageUsers(user)) {
    return NextResponse.json(
      { error: "Forbidden: You cannot invite users." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please provide a valid email, name, and role." },
        { status: 400 }
      );
    }

    const targetRole = parsed.data.role as UserRole;

    // Media Admin may invite Media Members ONLY if explicitly authorised
    if (user.role === "MEDIA_ADMIN" && targetRole !== "MEDIA_MEMBER") {
      return NextResponse.json(
        {
          error:
            "Forbidden: Authorised Media Admins can only invite Media Members.",
        },
        { status: 403 }
      );
    }

    if (!canModifyTargetUser(user, targetRole, targetRole)) {
      return NextResponse.json(
        { error: "Forbidden: Insufficient privileges for target role." },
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

    const email = parsed.data.email.trim().toLowerCase();
    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (existingProfile) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = hashInvitationToken(rawToken);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

    const { data: inserted, error } = await admin
      .from("invitations")
      .insert({
        email,
        full_name: parsed.data.fullName.trim(),
        role: targetRole,
        token_hash: tokenHash,
        invited_by: user.id,
        status: "PENDING",
        expires_at: expiresAt,
      })
      .select("id, email, full_name, role, status, expires_at, created_at")
      .single();

    if (error || !inserted) {
      return NextResponse.json(
        { error: "Failed to create invitation." },
        { status: 500 }
      );
    }

    await writeSupabaseAuditLog({
      actor: user,
      action: "INVITE",
      targetType: "INVITATION",
      targetId: inserted.id,
      targetName: inserted.email,
      details: { role: inserted.role },
    });

    const origin =
      process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
    const acceptUrl = `${origin}/accept-invitation?token=${rawToken}`;

    return NextResponse.json(
      {
        invitation: {
          id: inserted.id,
          email: inserted.email,
          fullName: inserted.full_name,
          role: inserted.role,
          token: rawToken,
          invitedBy: user.id,
          invitedByName: user.fullName,
          status: inserted.status,
          expiresAt: inserted.expires_at,
          createdAt: inserted.created_at,
        },
        acceptUrl,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to create invitation." },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse || !user) return errorResponse!;

  if (!canManageUsers(user)) {
    return NextResponse.json(
      { error: "Forbidden: You cannot modify users." },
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

  try {
    const body = await req.json();

    // 0. Review Self-Registration (SUPER_ADMIN only)
    if (body.action === "REVIEW_REGISTRATION") {
      if (user.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          {
            error:
              "Forbidden: Only an active Super Admin can approve or reject registrations.",
          },
          { status: 403 }
        );
      }

      const targetUserId = String(body.userId || "").trim();
      const decision = body.decision as "APPROVED" | "REJECTED";
      if (!targetUserId || !["APPROVED", "REJECTED"].includes(decision)) {
        return NextResponse.json(
          { error: "Invalid registration review payload." },
          { status: 400 }
        );
      }

      if (targetUserId === user.id) {
        return NextResponse.json(
          { error: "Forbidden: You cannot review your own account." },
          { status: 403 }
        );
      }

      const { data: targetRow, error: fetchErr } = await admin
        .from("profiles")
        .select(
          "id, email, full_name, role, status, department, sport_team, avatar_url, can_manage_members, reviewed_by, reviewed_at, created_at"
        )
        .eq("id", targetUserId)
        .maybeSingle();

      if (fetchErr || !targetRow) {
        return NextResponse.json(
          { error: "Pending registration profile not found." },
          { status: 404 }
        );
      }

      if (targetRow.status !== "PENDING") {
        return NextResponse.json(
          {
            error: `This registration has already been reviewed (current status: ${targetRow.status}).`,
          },
          { status: 409 }
        );
      }

      const now = new Date().toISOString();
      const nextStatus = decision === "APPROVED" ? "ACTIVE" : "REJECTED";

      const updatePayload: Record<string, unknown> = {
        status: nextStatus,
        can_manage_members: false,
        reviewed_by: user.id,
        reviewed_at: now,
        updated_at: now,
      };
      if (decision === "APPROVED") {
        // Always enforce CLUB_MEMBER on self-registration approval
        updatePayload.role = "CLUB_MEMBER";
      }

      const { data: updatedProfile, error: updateErr } = await admin
        .from("profiles")
        .update(updatePayload)
        .eq("id", targetUserId)
        .eq("status", "PENDING")
        .select(
          "id, email, full_name, role, status, department, sport_team, avatar_url, can_manage_members, reviewed_by, reviewed_at, created_at"
        )
        .single();

      if (updateErr || !updatedProfile) {
        return NextResponse.json(
          {
            error:
              updateErr?.message || "Failed to update registration status.",
          },
          { status: 500 }
        );
      }

      await writeSupabaseAuditLog({
        actor: user,
        action:
          decision === "APPROVED" ? "APPROVE_REQUEST" : "REJECT_REQUEST",
        targetType: "REGISTRATION",
        targetId: updatedProfile.id,
        targetName: updatedProfile.email,
        details: {
          decision,
          previousStatus: targetRow.status,
          newStatus: updatedProfile.status,
          role: updatedProfile.role,
        },
      });

      return NextResponse.json({
        user: mapDbProfileToUserProfile(updatedProfile),
      });
    }

    // 1. Review Access Request
    if (body.action === "REVIEW_REQUEST") {
      const requestId = String(body.requestId || "");
      const decision = body.decision as "APPROVED" | "REJECTED";
      if (!requestId || !["APPROVED", "REJECTED"].includes(decision)) {
        return NextResponse.json(
          { error: "Invalid request review payload." },
          { status: 400 }
        );
      }

      const { data: reqRow } = await admin
        .from("access_requests")
        .select("*")
        .eq("id", requestId)
        .maybeSingle();

      if (!reqRow) {
        return NextResponse.json(
          { error: "Access request not found." },
          { status: 404 }
        );
      }

      const assignedRole = (body.role || reqRow.requested_role) as UserRole;
      if (decision === "APPROVED") {
        if (user.role === "MEDIA_ADMIN" && assignedRole !== "MEDIA_MEMBER") {
          return NextResponse.json(
            {
              error:
                "Forbidden: Authorised Media Admins can only approve as Media Member.",
            },
            { status: 403 }
          );
        }
        if (!canModifyTargetUser(user, assignedRole, assignedRole)) {
          return NextResponse.json(
            { error: "Forbidden: Cannot approve with an elevated admin role." },
            { status: 403 }
          );
        }
      }

      const { data: updatedReq, error: updateReqErr } = await admin
        .from("access_requests")
        .update({
          status: decision,
          reviewed_by: user.id,
          reviewed_at: new Date().toISOString(),
        })
        .eq("id", requestId)
        .select("*")
        .single();

      if (updateReqErr || !updatedReq) {
        return NextResponse.json(
          { error: "Failed to update access request." },
          { status: 500 }
        );
      }

      let acceptUrl: string | undefined;
      let createdInvitation: Record<string, unknown> | undefined;

      if (decision === "APPROVED") {
        const rawToken = crypto.randomBytes(32).toString("hex");
        const tokenHash = hashInvitationToken(rawToken);
        const expiresAt = new Date(
          Date.now() + 1000 * 60 * 60 * 24 * 7
        ).toISOString();

        const { data: invRow } = await admin
          .from("invitations")
          .insert({
            email: reqRow.email.toLowerCase(),
            full_name: reqRow.full_name,
            role: assignedRole,
            token_hash: tokenHash,
            invited_by: user.id,
            status: "PENDING",
            expires_at: expiresAt,
          })
          .select("id, email, full_name, role, status, expires_at, created_at")
          .single();

        if (invRow) {
          const origin =
            process.env.NEXT_PUBLIC_APP_URL || new URL(req.url).origin;
          acceptUrl = `${origin}/accept-invitation?token=${rawToken}`;
          createdInvitation = {
            id: invRow.id,
            email: invRow.email,
            fullName: invRow.full_name,
            role: invRow.role,
            token: rawToken,
            invitedBy: user.id,
            invitedByName: user.fullName,
            status: invRow.status,
            expiresAt: invRow.expires_at,
            createdAt: invRow.created_at,
          };
        }
      }

      await writeSupabaseAuditLog({
        actor: user,
        action: decision === "APPROVED" ? "APPROVE_REQUEST" : "REJECT_REQUEST",
        targetType: "ACCESS_REQUEST",
        targetId: reqRow.id,
        targetName: reqRow.email,
        details: { decision, assignedRole },
      });

      return NextResponse.json({
        request: {
          id: updatedReq.id,
          email: updatedReq.email,
          fullName: updatedReq.full_name,
          studentOrStaffId: updatedReq.student_or_staff_id,
          department: updatedReq.department,
          reason: updatedReq.reason,
          requestedRole: updatedReq.requested_role,
          status: updatedReq.status,
          reviewedBy: updatedReq.reviewed_by,
          reviewedAt: updatedReq.reviewed_at,
          createdAt: updatedReq.created_at,
        },
        invitation: createdInvitation,
        acceptUrl,
      });
    }

    // 2. Revoke Invitation
    if (body.action === "REVOKE_INVITE") {
      const invitationId = String(body.invitationId || "");
      const { data: inv } = await admin
        .from("invitations")
        .select("id, email, role, status")
        .eq("id", invitationId)
        .maybeSingle();

      if (!inv) {
        return NextResponse.json(
          { error: "Invitation not found." },
          { status: 404 }
        );
      }

      if (!canModifyTargetUser(user, inv.role as UserRole)) {
        return NextResponse.json(
          { error: "Forbidden: Cannot revoke an administrator invitation." },
          { status: 403 }
        );
      }

      const { data: updatedInv } = await admin
        .from("invitations")
        .update({ status: "REVOKED" })
        .eq("id", invitationId)
        .select("id, email, full_name, role, status, expires_at, created_at")
        .single();

      await writeSupabaseAuditLog({
        actor: user,
        action: "INVITE",
        targetType: "INVITATION",
        targetId: inv.id,
        targetName: inv.email,
        details: { event: "INVITE_REVOKED" },
      });

      return NextResponse.json({ invitation: updatedInv });
    }

    // 3. Update User Role / Status / Authorization
    const targetId = String(body.userId || "");
    const { data: targetRow } = await admin
      .from("profiles")
      .select(
        "id, email, full_name, role, status, department, avatar_url, can_manage_members, created_at"
      )
      .eq("id", targetId)
      .maybeSingle();

    if (!targetRow) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    // CRITICAL: Users must never be able to change their own role or privileges
    if (targetRow.id === user.id) {
      return NextResponse.json(
        { error: "Forbidden: You cannot modify your own role or account status." },
        { status: 403 }
      );
    }

    const nextRole = body.role as UserRole | undefined;
    if (nextRole && user.role !== "SUPER_ADMIN") {
      return NextResponse.json(
        {
          error:
            "Forbidden: Only Super Admin can assign or promote user roles.",
        },
        { status: 403 }
      );
    }

    if (!canModifyTargetUser(user, targetRow.role as UserRole, nextRole)) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Media Admins cannot modify Super Admin or Media Admin privileges.",
        },
        { status: 403 }
      );
    }

    const updates: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (nextRole) updates.role = nextRole;
    if (body.status === "ACTIVE" || body.status === "SUSPENDED") {
      updates.status = body.status;
    }
    if (typeof body.canManageMembers === "boolean") {
      if (user.role !== "SUPER_ADMIN") {
        return NextResponse.json(
          { error: "Only Super Admin can grant member management authority." },
          { status: 403 }
        );
      }
      updates.can_manage_members = body.canManageMembers;
    }

    const { data: updatedUser, error: updateErr } = await admin
      .from("profiles")
      .update(updates)
      .eq("id", targetId)
      .select(
        "id, email, full_name, role, status, department, avatar_url, can_manage_members, created_at"
      )
      .single();

    if (updateErr || !updatedUser) {
      return NextResponse.json(
        { error: updateErr?.message || "Failed to update user." },
        { status: 500 }
      );
    }

    await writeSupabaseAuditLog({
      actor: user,
      action: "ROLE_CHANGE",
      targetType: "USER",
      targetId: updatedUser.id,
      targetName: updatedUser.email,
      details: updates,
    });

    return NextResponse.json({ user: mapDbProfileToUserProfile(updatedUser) });
  } catch {
    return NextResponse.json(
      { error: "Failed to update user." },
      { status: 400 }
    );
  }
}
