export type UserRole =
  | "SUPER_ADMIN"
  | "MEDIA_ADMIN"
  | "MEDIA_MEMBER"
  | "CLUB_MEMBER";

export type AccountStatus = "ACTIVE" | "PENDING" | "REJECTED" | "SUSPENDED";
export type InviteStatus = "PENDING" | "ACCEPTED" | "REVOKED" | "EXPIRED";
export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type MediaType = "PHOTO" | "VIDEO" | "DESIGN";

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: AccountStatus;
  department?: string;
  sportTeam?: string;
  avatarUrl?: string;
  canManageMembers: boolean;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface Invitation {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  token: string;
  invitedBy: string;
  invitedByName: string;
  status: InviteStatus;
  expiresAt: string;
  createdAt: string;
}

export interface AccessRequest {
  id: string;
  email: string;
  fullName: string;
  studentOrStaffId: string;
  department: string;
  reason: string;
  requestedRole: UserRole;
  status: RequestStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface SportCategory {
  id: string;
  name: string;
  slug: string;
  isDefault: boolean;
  createdAt: string;
}

export type DriveSyncStatus = "PENDING" | "SYNCED" | "FAILED";
export type EventType = "SPORTS" | "MEETUP" | "OTHER";

export interface DriveFolderRecord {
  id: string;
  driveFolderId: string;
  parentDriveFolderId: string;
  folderName: string;
  folderKind: "EVENT" | "SPORT" | "MATCH" | "SUBFOLDER";
  eventId?: string;
  sportId?: string;
  sportName?: string;
  fixtureId?: string;
  matchLabel?: string;
  syncStatus: DriveSyncStatus;
  syncError?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SportEvent {
  id: string;
  title: string;
  slug: string;
  sport: string;
  sportId?: string;
  eventType?: EventType;
  eventDate: string;
  venue: string;
  description: string;
  coverDriveId?: string;
  coverUrl?: string;
  isPublicToClub: boolean;
  mediaCount: number;
  driveFolderId?: string;
  driveParentFolderId?: string;
  driveSyncStatus?: DriveSyncStatus;
  driveSyncError?: string;
  driveLastSyncedAt?: string;
  createdBy: string;
  createdAt: string;
}

export type MediaPublishStatus =
  | "PENDING_REVIEW"
  | "APPROVED"
  | "PUBLISHED"
  | "REJECTED"
  | "ARCHIVED";

export interface MediaItem {
  id: string;
  title: string;
  description?: string;
  type: MediaType;
  mimeType: string;
  fileSizeBytes: number;
  width?: number;
  height?: number;
  durationSeconds?: number;
  driveFileId: string;
  driveFolderId?: string;
  fileHash?: string;
  thumbnailUrl: string;
  previewUrl: string;
  downloadUrl: string;
  eventId?: string;
  eventTitle?: string;
  fixtureId?: string;
  sport?: string;
  sportId?: string;
  uploadedBy: string;
  uploadedByName: string;
  tags: string[];
  isFeatured: boolean;
  publishStatus?: MediaPublishStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  publishedBy?: string;
  publishedAt?: string;
  reviewNotes?: string;
  spouralCollection?: string;
  isCover?: boolean;
  createdAt: string;
}

export interface SpouralStanding {
  id: string;
  teamName: string;
  category: "OVERALL" | "BOYS" | "GIRLS" | "FACULTY" | "MIXED";
  sport: string;
  gold: number;
  silver: number;
  bronze: number;
  totalPoints: number;
  updatedAt: string;
}

export interface SpouralHallOfFameEntry {
  id: string;
  title: string;
  sport: string;
  category: "BOYS" | "GIRLS" | "FACULTY" | "MIXED";
  placement:
    | "CHAMPION"
    | "RUNNER_UP"
    | "THIRD_PLACE"
    | "OUTSTANDING_PERFORMER";
  winnerName: string;
  teamOrDept?: string;
  notes?: string;
  mediaId?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface SpouralAnnouncement {
  id: string;
  title: string;
  body: string;
  kind: "NOTICE" | "SCHEDULE_CHANGE" | "MATCH_UPDATE" | "EVENT" | "RESULT";
  isPublished: boolean;
  isPinned: boolean;
  createdAt: string;
}

export type TemplateCategory =
  | "MATCHDAY"
  | "MATCH_RESULTS"
  | "SCORECARDS"
  | "PLAYER_OF_THE_MATCH"
  | "STARTING_LINEUPS"
  | "TOURNAMENT"
  | "FIXTURES"
  | "PLAYER_INTRODUCTION"
  | "PLAYER_STATISTICS"
  | "VICTORY_CELEBRATION"
  | "SPORTS_ANNOUNCEMENTS"
  | "RECRUITMENT"
  | "EVENT_PROMOTION"
  | "INSTAGRAM_POSTS"
  | "INSTAGRAM_STORIES"
  | "REEL_COVERS"
  | "SPONSOR_PROMOTIONS";

export interface StudioTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  collection?: string;
  contentType?: string;
  layoutVariation?: string;
  resultType?: string;
  sport?: string;
  description?: string;
  aspectRatio: string;
  width: number;
  height: number;
  fabricJson: Record<string, unknown>;
  previewUrl: string;
  createdBy: string;
  isActive: boolean;
  isPopular?: boolean;
  isRecommended?: boolean;
  isBuiltIn?: boolean;
  tags?: string[];
  createdAt: string;
}

export type FixtureCategory = "BOYS" | "GIRLS" | "FACULTY" | "MIXED";

export type FixtureStatus =
  | "SCHEDULED"
  | "LIVE"
  | "COMPLETED"
  | "POSTPONED"
  | "CANCELLED";

export type ConflictVerificationStatus =
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "RESOLVED"
  | "AWAITING_CONFIRMATION";

export interface Fixture {
  id: string;
  externalFixtureId?: string;
  festName: string;
  srNo?: number;
  eventName: string;
  sport: string;
  category: FixtureCategory;
  categoryDetail?: string;
  department?: string;
  scheduledDate: string;
  dateRaw?: string;
  reportingTime: string;
  matchStartTime: string;
  expectedEndTime?: string;
  matchDuration?: string;
  matchNo?: string;
  stageCode: string;
  stageLabel: string;
  stageInferred?: string;
  venue: string;
  pointsDisplay: string;
  status: FixtureStatus;
  teamA?: string;
  teamB?: string;
  scoreSummary?: string;
  winner?: string;
  resultNotes?: string;
  matchFormat?: string;
  assignedScorekeeper?: string;
  adminNotes?: string;
  scoreDetails?: Record<string, unknown>;
  matchTimeline?: { id: string; time: string; label: string; detail?: string }[];
  isConditional?: boolean;
  qualificationCondition?: string;
  aimlStatus?: string;
  aimlEvidence?: string;
  sourceFile?: string;
  sourcePage?: string;
  verificationStatus?: ConflictVerificationStatus;
  confidence?: string;
  notes?: string;
  isUncertain: boolean;
  uncertaintyNote?: string;
  sourceDocument: string;
  linkedEventId?: string;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CulturalEvent {
  id: string;
  externalEventId: string;
  festName: string;
  eventName: string;
  category: string;
  dateRaw: string;
  dateIso?: string;
  dayRaw?: string;
  startTimeRaw?: string;
  endTimeRaw?: string;
  venue?: string;
  teamsDepartments?: string;
  stageRound?: string;
  reportingTime?: string;
  registrationDeadline?: string;
  instructions?: string;
  aimlEvidence?: string;
  confidence?: string;
  notes?: string;
  sourceFile: string;
  sourcePage?: string;
  status: FixtureStatus;
  winner?: string;
  resultNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleConflict {
  id: string;
  conflictKey: string;
  item: string;
  sport?: string;
  category?: string;
  versionA: string;
  sourceA?: string;
  versionB: string;
  sourceB: string;
  status: ConflictVerificationStatus;
  resolutionNotes?: string;
  confirmedValue?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudioDesign {
  id: string;
  title: string;
  ownerId: string;
  ownerName?: string;
  width: number;
  height: number;
  aspectRatio: string;
  backgroundColor: string;
  fabricJson: Record<string, unknown>;
  thumbnailUrl?: string;
  templateId?: string;
  eventId?: string;
  createdAt: string;
  updatedAt: string;
}

export type BrandAssetCategory =
  | "LOGO"
  | "BADGE"
  | "WATERMARK"
  | "FONT"
  | "COLOR_PALETTE"
  | "SPONSOR"
  | "SPONSOR_PRESET";

export interface BrandAsset {
  id: string;
  name: string;
  category: BrandAssetCategory;
  value: string;
  driveFileId?: string;
  previewUrl?: string;
  metadata?: Record<string, string>;
  updatedBy: string;
  updatedAt: string;
}

export interface StorageSettings {
  singlePhotoLimitMb: number;
  singleVideoLimitMb: number;
  photoBatchLimitMb: number;
  videoBatchLimitMb: number;
  allowClubMemberDownloads: boolean;
  warningThreshold80: number;
  warningThreshold90: number;
  updatedBy?: string;
  updatedAt: string;
}

export type StorageWarningLevel = "NONE" | "WARNING_80" | "WARNING_90" | "EXHAUSTED";

export interface StorageQuotaInfo {
  configured: boolean;
  missingConfig: string[];
  totalBytes: number | null;
  usedBytes: number;
  availableBytes: number | null;
  usagePercent: number | null;
  warningLevel: StorageWarningLevel;
  source: "GOOGLE_DRIVE" | "UNCONFIGURED";
  isSharedDrive: boolean;
  photoBytes: number;
  videoBytes: number;
  designBytes: number;
  photoCount: number;
  videoCount: number;
  designCount: number;
  totalFiles: number;
}

export type AuditAction =
  | "UPLOAD"
  | "DELETE"
  | "INVITE"
  | "ROLE_CHANGE"
  | "APPROVE_REQUEST"
  | "REJECT_REQUEST"
  | "STORAGE_UPDATE"
  | "EXPORT_DESIGN"
  | "EVENT_CREATE"
  | "MASTER_SCHEDULE_IMPORTED"
  | "SCHEDULE_CONFLICT_UPDATED"
  | "CULTURAL_EVENT_UPDATED";

export interface AuditLog {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: UserRole;
  action: AuditAction;
  targetType: string;
  targetId?: string;
  targetName: string;
  details: Record<string, unknown>;
  createdAt: string;
}
