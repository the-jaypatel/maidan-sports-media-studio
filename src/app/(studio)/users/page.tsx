"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Search,
  Shield,
  ShieldAlert,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useSession } from "@/components/providers/SessionContext";
import { Badge, Button, Card, Input, Select } from "@/components/ui/primitives";
import {
  canManageUsers,
  canModifyTargetUser,
  ROLE_LABELS,
} from "@/lib/rbac";
import { formatDate } from "@/lib/utils";
import type {
  AccessRequest,
  Invitation,
  UserProfile,
  UserRole,
} from "@/types";

interface UserStats {
  totalMembers: number;
  superAdminCount: number;
  mediaAdminCount: number;
  mediaMemberCount: number;
  clubMemberCount: number;
  pendingRegistrations: number;
  pendingInvitations: number;
  pendingRequests: number;
}

export default function UserManagementPage() {
  const { user } = useSession();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [stats, setStats] = useState<UserStats>({
    totalMembers: 0,
    superAdminCount: 0,
    mediaAdminCount: 0,
    mediaMemberCount: 0,
    clubMemberCount: 0,
    pendingRegistrations: 0,
    pendingInvitations: 0,
    pendingRequests: 0,
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("MEDIA_MEMBER");
  const [latestInviteUrl, setLatestInviteUrl] = useState("");
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [requestRoles, setRequestRoles] = useState<Record<string, UserRole>>({});
  const [msg, setMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [reviewingUserId, setReviewingUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users || []);
        setInvitations(data.invitations || []);
        setRequests(data.accessRequests || []);
        if (data.stats) setStats(data.stats);
      } else {
        const data = await res.json().catch(() => ({}));
        if (data.error) setErrorMsg(data.error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (statusFilter !== "ALL" && u.status !== statusFilter) return false;
      if (
        q &&
        !u.fullName.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q) &&
        !(u.department || "").toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  if (!user) return null;

  if (!canManageUsers(user)) {
    return (
      <Card className="p-10 text-center max-w-xl mx-auto mt-10">
        <ShieldAlert className="h-10 w-10 text-[#FF5A1F] mx-auto mb-3" />
        <h1 className="font-display text-3xl font-bold uppercase text-white">
          User Management Restricted
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          Only Super Admins and explicitly authorised Media Admins can invite or
          manage club accounts.
        </p>
      </Card>
    );
  }

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    setErrorMsg("");
    setLatestInviteUrl("");

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: inviteEmail,
        fullName: inviteName,
        role: inviteRole,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setInviteEmail("");
      setInviteName("");
      if (data.acceptUrl) setLatestInviteUrl(data.acceptUrl);
      setMsg(`Invitation created for ${data.invitation.email}.`);
      await load();
    } else {
      setErrorMsg(data.error || "Could not create invitation.");
    }
  }

  async function updateUser(
    userId: string,
    patch: {
      role?: UserRole;
      status?: "ACTIVE" | "SUSPENDED";
      canManageMembers?: boolean;
    }
  ) {
    setMsg("");
    setErrorMsg("");
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, ...patch }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg(`Updated ${data.user.fullName}.`);
      await load();
    } else {
      setErrorMsg(data.error || "Update blocked by backend RBAC.");
    }
  }

  async function revokeInvitation(invitationId: string) {
    setMsg("");
    setErrorMsg("");
    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REVOKE_INVITE",
        invitationId,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setMsg("Invitation revoked.");
      await load();
    } else {
      setErrorMsg(data.error || "Could not revoke invitation.");
    }
  }

  async function reviewRequest(
    requestId: string,
    decision: "APPROVED" | "REJECTED",
    defaultRole: UserRole
  ) {
    setMsg("");
    setErrorMsg("");
    setLatestInviteUrl("");

    const assignedRole =
      user?.role === "MEDIA_ADMIN"
        ? "MEDIA_MEMBER"
        : requestRoles[requestId] || defaultRole;

    const res = await fetch("/api/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "REVIEW_REQUEST",
        requestId,
        decision,
        role: assignedRole,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      if (data.acceptUrl) setLatestInviteUrl(data.acceptUrl);
      setMsg(`Access request ${decision.toLowerCase()}.`);
      await load();
    } else {
      setErrorMsg(data.error || "Action failed.");
    }
  }

  async function reviewRegistration(
    userId: string,
    decision: "APPROVED" | "REJECTED"
  ) {
    if (reviewingUserId) return;
    setMsg("");
    setErrorMsg("");
    setReviewingUserId(userId);
    try {
      const res = await fetch("/api/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "REVIEW_REGISTRATION",
          userId,
          decision,
        }),
      });
      if (res.status === 401) {
        setErrorMsg("Your session has expired. Please sign in again.");
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.user) {
        setMsg(
          `Registration ${
            decision === "APPROVED"
              ? "approved (Club Member • ACTIVE)"
              : "rejected"
          } for ${data.user.email}.`
        );
        await load();
      } else {
        setErrorMsg(data.error || "Failed to process registration review.");
      }
    } catch {
      setErrorMsg("Network error while reviewing registration.");
    } finally {
      setReviewingUserId(null);
    }
  }

  function copyUrl(url: string) {
    navigator.clipboard.writeText(url);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  }

  const pendingRegistrations = users.filter((u) => u.status === "PENDING");
  const pendingRequests = requests.filter((r) => r.status === "PENDING");

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="orange" className="mb-2">
            SUPABASE AUTH & RLS ADMINISTRATION
          </Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase text-white">
            User Management
          </h1>
          <p className="text-sm text-zinc-400">
            Invite club members, assign roles, manage account status, and review
            access requests.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Users className="h-4 w-4 text-[#FF5A1F]" />
          <span>Signed in as {ROLE_LABELS[user.role]}</span>
        </div>
      </div>

      {/* Role & Request Statistics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Total Members
          </span>
          <p className="font-display text-3xl font-extrabold text-white mt-1">
            {stats.totalMembers}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Super Admins
          </span>
          <p className="font-display text-3xl font-extrabold text-[#FF5A1F] mt-1">
            {stats.superAdminCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Media Admins
          </span>
          <p className="font-display text-3xl font-extrabold text-white mt-1">
            {stats.mediaAdminCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Media Members
          </span>
          <p className="font-display text-3xl font-extrabold text-white mt-1">
            {stats.mediaMemberCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Club Members
          </span>
          <p className="font-display text-3xl font-extrabold text-white mt-1">
            {stats.clubMemberCount}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Pending Signups
          </span>
          <p className="font-display text-3xl font-extrabold text-amber-400 mt-1">
            {stats.pendingRegistrations}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Pending Invites
          </span>
          <p className="font-display text-3xl font-extrabold text-amber-400 mt-1">
            {stats.pendingInvitations}
          </p>
        </Card>
        <Card className="p-3.5">
          <span className="text-[10px] font-semibold uppercase text-zinc-500">
            Access Requests
          </span>
          <p className="font-display text-3xl font-extrabold text-amber-400 mt-1">
            {stats.pendingRequests}
          </p>
        </Card>
      </div>

      {msg && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-200">
          {msg}
        </div>
      )}

      {errorMsg && (
        <div className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-2.5 text-xs text-red-200">
          {errorMsg}
        </div>
      )}

      {latestInviteUrl && (
        <Card className="p-4 border-[#FF5A1F]/40 bg-[#FF5A1F]/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase text-[#FF7A47]">
                One-Time Secure Invitation Link Generated
              </p>
              <p className="text-xs text-zinc-200 font-mono truncate mt-1">
                {latestInviteUrl}
              </p>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => copyUrl(latestInviteUrl)}
              className="shrink-0"
            >
              <Copy className="h-3.5 w-3.5" />
              {copiedUrl ? "Copied!" : "Copy Invite Link"}
            </Button>
          </div>
        </Card>
      )}

      {/* Invite Form */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-[#FF5A1F]" />
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Send Administrator Invitation
            </h2>
          </div>
          {user.role === "MEDIA_ADMIN" && (
            <Badge variant="muted">Media Member Invites Only</Badge>
          )}
        </div>

        <form onSubmit={handleInvite} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4">
            <Input
              required
              placeholder="Full Name"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
            />
          </div>
          <div className="md:col-span-4">
            <Input
              type="email"
              required
              placeholder="member@aimldept.org"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
            />
          </div>
          <div className="md:col-span-2">
            <Select
              value={user.role === "MEDIA_ADMIN" ? "MEDIA_MEMBER" : inviteRole}
              disabled={user.role === "MEDIA_ADMIN"}
              onChange={(e) => setInviteRole(e.target.value as UserRole)}
            >
              <option value="MEDIA_MEMBER">Media Member</option>
              {user.role === "SUPER_ADMIN" && (
                <>
                  <option value="CLUB_MEMBER">Club Member</option>
                  <option value="MEDIA_ADMIN">Media Admin</option>
                  <option value="SUPER_ADMIN">Super Admin</option>
                </>
              )}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Button type="submit" className="w-full">
              Send Invite
            </Button>
          </div>
        </form>
      </Card>

      {/* Pending Self-Registrations (SUPER_ADMIN only) */}
      {user.role === "SUPER_ADMIN" && pendingRegistrations.length > 0 && (
        <Card className="p-6 space-y-4 border-amber-500/35">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-[#FF5A1F]" />
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Pending Registrations ({pendingRegistrations.length})
              </h2>
            </div>
            <Badge variant="warning">Super Admin Approval Required</Badge>
          </div>

          <div className="space-y-3">
            {pendingRegistrations.map((reg) => (
              <div
                key={reg.id}
                className="rounded-xl border border-zinc-800 bg-[#0B0B0E] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">
                      {reg.fullName}
                    </span>
                    <Badge variant="orange">CLUB_MEMBER</Badge>
                    <Badge variant="warning">PENDING</Badge>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {reg.email} • {reg.department || "No department"}
                    {reg.sportTeam ? ` • Sport/Team: ${reg.sportTeam}` : ""}
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-1">
                    Registered on {formatDate(reg.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Button
                    size="sm"
                    disabled={reviewingUserId === reg.id}
                    onClick={() => reviewRegistration(reg.id, "APPROVED")}
                  >
                    <Check className="h-3.5 w-3.5" />
                    {reviewingUserId === reg.id
                      ? "Processing..."
                      : "Approve (Club Member)"}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={reviewingUserId === reg.id}
                    onClick={() => reviewRegistration(reg.id, "REJECTED")}
                  >
                    <X className="h-3.5 w-3.5" />
                    {reviewingUserId === reg.id ? "Processing..." : "Reject"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Pending Access Requests */}
      {pendingRequests.length > 0 && (
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="h-5 w-5 text-[#FF5A1F]" />
            <h2 className="font-display text-2xl font-bold uppercase text-white">
              Pending Access Requests ({pendingRequests.length})
            </h2>
          </div>

          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="rounded-xl border border-zinc-800 bg-[#0B0B0E] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">
                      {req.fullName}
                    </span>
                    <Badge variant="muted">{req.studentOrStaffId}</Badge>
                    <Badge variant="orange">
                      Requested: {ROLE_LABELS[req.requestedRole]}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {req.email} • {req.department}
                  </p>
                  <p className="text-xs text-zinc-300 mt-1.5">{req.reason}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {user.role === "SUPER_ADMIN" && (
                    <Select
                      value={requestRoles[req.id] || req.requestedRole}
                      onChange={(e) =>
                        setRequestRoles((prev) => ({
                          ...prev,
                          [req.id]: e.target.value as UserRole,
                        }))
                      }
                      className="h-8 text-xs w-36"
                    >
                      <option value="CLUB_MEMBER">Club Member</option>
                      <option value="MEDIA_MEMBER">Media Member</option>
                      <option value="MEDIA_ADMIN">Media Admin</option>
                    </Select>
                  )}
                  <Button
                    size="sm"
                    onClick={() =>
                      reviewRequest(req.id, "APPROVED", req.requestedRole)
                    }
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve & Invite
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() =>
                      reviewRequest(req.id, "REJECTED", req.requestedRole)
                    }
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Active Users Table with Search & Filters */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold uppercase text-white">
            Registered Members ({filteredUsers.length})
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 lg:w-[540px]">
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-3 top-3" />
              <Input
                placeholder="Search name, email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-8 h-9 text-xs"
              />
            </div>
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="ALL">All Roles</option>
              <option value="SUPER_ADMIN">Super Admin</option>
              <option value="MEDIA_ADMIN">Media Admin</option>
              <option value="MEDIA_MEMBER">Media Member</option>
              <option value="CLUB_MEMBER">Club Member</option>
            </Select>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 text-xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="PENDING">Pending</option>
              <option value="REJECTED">Rejected</option>
              <option value="SUSPENDED">Suspended</option>
            </Select>
          </div>
        </div>

        {loading ? (
          <p className="text-xs text-zinc-500 py-6">Loading members...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-zinc-800 text-zinc-500 uppercase">
                  <th className="py-2.5 pr-4">Member</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Member Mgmt Auth</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredUsers.map((u) => {
                  const isSelf = u.id === user.id;
                  const editable = !isSelf && canModifyTargetUser(user, u.role);
                  return (
                    <tr key={u.id} className="text-zinc-300">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-white">
                          {u.fullName} {isSelf && "(You)"}
                        </p>
                        <p className="text-zinc-500">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4 text-zinc-400">
                        {u.department || "AIML Department"}
                      </td>
                      <td className="py-3 pr-4">
                        {editable && user.role === "SUPER_ADMIN" ? (
                          <Select
                            value={u.role}
                            onChange={(e) =>
                              updateUser(u.id, {
                                role: e.target.value as UserRole,
                              })
                            }
                            className="h-8 text-xs w-40"
                          >
                            <option value="CLUB_MEMBER">Club Member</option>
                            <option value="MEDIA_MEMBER">Media Member</option>
                            <option value="MEDIA_ADMIN">Media Admin</option>
                            <option value="SUPER_ADMIN">Super Admin</option>
                          </Select>
                        ) : (
                          <Badge variant="orange">{ROLE_LABELS[u.role]}</Badge>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        {u.role === "MEDIA_ADMIN" &&
                        user.role === "SUPER_ADMIN" &&
                        !isSelf ? (
                          <button
                            type="button"
                            onClick={() =>
                              updateUser(u.id, {
                                canManageMembers: !u.canManageMembers,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1 text-[11px] hover:border-[#FF5A1F] cursor-pointer"
                          >
                            <Shield className="h-3 w-3 text-[#FF5A1F]" />
                            {u.canManageMembers ? "Authorised" : "Not Authorised"}
                          </button>
                        ) : (
                          <span className="text-zinc-500">
                            {u.canManageMembers ? "Yes" : "No"}
                          </span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge
                          variant={
                            u.status === "ACTIVE"
                              ? "success"
                              : u.status === "PENDING"
                              ? "warning"
                              : "danger"
                          }
                        >
                          {u.status}
                        </Badge>
                      </td>
                      <td className="py-3">
                        {editable ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() =>
                              updateUser(u.id, {
                                status:
                                  u.status === "ACTIVE"
                                    ? "SUSPENDED"
                                    : "ACTIVE",
                              })
                            }
                          >
                            {u.status === "ACTIVE" ? "Suspend" : "Activate"}
                          </Button>
                        ) : (
                          <span className="text-zinc-600">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Invitations */}
      <Card className="p-6">
        <h2 className="font-display text-2xl font-bold uppercase text-white mb-4">
          Invitations ({invitations.length})
        </h2>
        {invitations.length === 0 ? (
          <p className="text-xs text-zinc-500">No invitations sent yet.</p>
        ) : (
          <div className="space-y-2.5">
            {invitations.map((inv) => (
              <div
                key={inv.id}
                className="rounded-xl border border-zinc-800 bg-[#0B0B0E] px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <span className="font-semibold text-white">
                    {inv.fullName}
                  </span>{" "}
                  <span className="text-zinc-400">({inv.email})</span>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Badge variant="orange">{ROLE_LABELS[inv.role]}</Badge>
                    <Badge
                      variant={
                        inv.status === "PENDING"
                          ? "warning"
                          : inv.status === "ACCEPTED"
                          ? "success"
                          : "muted"
                      }
                    >
                      {inv.status}
                    </Badge>
                    <span className="text-zinc-500">
                      Invited by {inv.invitedByName} • Expires{" "}
                      {formatDate(inv.expiresAt)}
                    </span>
                  </div>
                </div>

                {inv.status === "PENDING" &&
                  canModifyTargetUser(user, inv.role) && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => revokeInvitation(inv.id)}
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Revoke
                    </Button>
                  )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
