import type { StorageSettings, UserProfile, UserRole } from "@/types";

export const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  MEDIA_ADMIN: "Media Admin",
  MEDIA_MEMBER: "Media Member",
  CLUB_MEMBER: "Club Member",
};

export const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  SUPER_ADMIN:
    "Full platform control: users, roles, storage limits, media, events, templates, branding, and permanent deletion.",
  MEDIA_ADMIN:
    "Manage uploads, organise event galleries, templates & branding, permanently delete media, and manage authorised members.",
  MEDIA_MEMBER:
    "Upload photos & videos, organise uploaded media into events, use Creative Studio, and download media.",
  CLUB_MEMBER:
    "Browse event galleries, view media, and download assets when permitted by administrators.",
};

export function canUploadMedia(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN" || role === "MEDIA_MEMBER";
}

export function canDeleteMedia(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canOrganiseEvents(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN" || role === "MEDIA_MEMBER";
}

export function canCreateOrEditEvents(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canUseStudio(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN" || role === "MEDIA_MEMBER";
}

export function canManageTemplatesAndBranding(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canManageStorage(role: UserRole): boolean {
  return role === "SUPER_ADMIN";
}

export function canViewStorageDetails(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canManageUsers(user: Pick<UserProfile, "role" | "canManageMembers">): boolean {
  if (user.role === "SUPER_ADMIN") return true;
  if (user.role === "MEDIA_ADMIN" && user.canManageMembers) return true;
  return false;
}

export function canModifyTargetUser(
  actor: Pick<UserProfile, "role" | "canManageMembers">,
  targetRole: UserRole,
  newRole?: UserRole
): boolean {
  if (actor.role === "SUPER_ADMIN") return true;
  if (actor.role === "MEDIA_ADMIN" && actor.canManageMembers) {
    // Media Admin cannot modify Super Admin or promote anyone to Super Admin / Media Admin
    if (targetRole === "SUPER_ADMIN" || targetRole === "MEDIA_ADMIN") return false;
    if (newRole && (newRole === "SUPER_ADMIN" || newRole === "MEDIA_ADMIN")) return false;
    return true;
  }
  return false;
}

export function canDownloadMedia(role: UserRole, settings: StorageSettings): boolean {
  if (role === "SUPER_ADMIN" || role === "MEDIA_ADMIN" || role === "MEDIA_MEMBER") {
    return true;
  }
  return settings.allowClubMemberDownloads;
}

export function canViewAuditLogs(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canReviewAndPublishMedia(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canManageSpouralContent(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}

export function canUpdateScores(role: UserRole): boolean {
  return role === "SUPER_ADMIN" || role === "MEDIA_ADMIN";
}
