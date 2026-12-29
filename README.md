<div align="center">

<img src="./public/readme-hero.svg" alt="MAIDAN Sports Media Studio" width="100%" />

<br /><br />

# MAIDAN — SPORTS MEDIA STUDIO

**Capture the Game. Create the Story. Own the Moment.**

*An integrated sports media, tournament management, and creative production platform built for **MAIDAN Sports Club** (AIML Department).*

<p>
  <a href="https://github.com/the-jaypatel/maidan-sports-media-studio"><img src="https://img.shields.io/badge/Repository-maidan--sports--media--studio-0B0F14?style=for-the-badge&logo=github&logoColor=22C55E" alt="GitHub Repository" /></a>
  <img src="https://img.shields.io/badge/Next.js-16.5.3-0B0F14?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16.5.3" />
  <img src="https://img.shields.io/badge/TypeScript-5-0B0F14?style=for-the-badge&logo=typescript&logoColor=3178C6" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Auth%20%26%20DB-0B0F14?style=for-the-badge&logo=supabase&logoColor=22C55E" alt="Supabase" />
  <img src="https://img.shields.io/badge/Google%20Drive-OAuth%202.0-0B0F14?style=for-the-badge&logo=googledrive&logoColor=22C55E" alt="Google Drive API" />
</p>

<p>
  <a href="#overview">Overview</a> •
  <a href="#showcase">Showcase</a> •
  <a href="#tech-stack">Tech Stack</a> •
  <a href="#architecture">Architecture</a> •
  <a href="#structure">Structure</a> •
  <a href="#features">Features</a> •
  <a href="#installation">Installation</a> •
  <a href="#database">Database</a>
</p>

</div>

---

<a id="overview"></a>
## 1. Project Overview

**MAIDAN Sports Media Studio** unifies live tournament operations, high-volume photo/video archival, and social graphics creation into a single web platform. Public visitors can follow **SPOURAL'27** fixtures, live scores, results, leaderboards, and curated highlights, while authorised MAIDAN media members and administrators manage uploads, review workflows, and creative templates behind role-based access control.

<table>
  <thead>
    <tr>
      <th align="left" width="32%">Module</th>
      <th align="left">What It Does</th>
      <th align="left" width="22%">Key Routes</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Creative Studio</strong></td>
      <td>Fabric.js canvas editor with smart alignment guides, snap-to-grid, layer reordering/locking, club &amp; sponsor elements, and high-res Sharp export.</td>
      <td><code>/studio</code><br /><code>/studio/editor</code><br /><code>/templates</code></td>
    </tr>
    <tr>
      <td><strong>2. Media Library</strong></td>
      <td>Searchable archive for club photos and videos with inline streaming previews, format conversion downloads (Original, JPEG, PNG), and deletion controls.</td>
      <td><code>/media</code><br /><code>/upload</code></td>
    </tr>
    <tr>
      <td><strong>3. Google Drive Integration</strong></td>
      <td>Server-side OAuth 2.0 integration with direct browser-to-Drive resumable uploads, 8 MB chunked video streaming, quota monitoring, and event/sport folder sync.</td>
      <td><code>/storage</code><br /><code>/api/media/*</code></td>
    </tr>
    <tr>
      <td><strong>4. SPOURAL'27 Tournament Hub</strong></td>
      <td>Public-first festival landing hub featuring countdowns, featured matches, AIML tracker, cultural schedule, announcements, and Hall of Fame.</td>
      <td><code>/spoural</code><br /><code>/spoural/aiml</code><br /><code>/spoural/cultural</code></td>
    </tr>
    <tr>
      <td><strong>5. Fixtures &amp; Match Management</strong></td>
      <td>Four-style timetable viewer (Broadcast, Timeline, Match Cards, Table) plus sport-wise match administration for CSPIT-AIML fixtures.</td>
      <td><code>/fixtures</code><br /><code>/spoural/fixtures</code><br /><code>/admin/spoural/sports</code></td>
    </tr>
    <tr>
      <td><strong>6. Live Score Centre</strong></td>
      <td>Real-time match centre with sport-specific scoreboards (Cricket, Football, Basketball, Volleyball, Chess, Table Tennis, Kabaddi, Pickleball, and more).</td>
      <td><code>/spoural/live</code><br /><code>/spoural/matches/[id]</code></td>
    </tr>
    <tr>
      <td><strong>7. Results &amp; Leaderboards</strong></td>
      <td>Completed match results, medal tallies, and university-wide standings synced from official public feeds with AIML row highlighting.</td>
      <td><code>/spoural/results</code><br /><code>/spoural/leaderboard</code></td>
    </tr>
    <tr>
      <td><strong>8. User Management &amp; RBAC</strong></td>
      <td>Invitation-based onboarding, self-registration with Super Admin approval, role assignment (<code>SUPER_ADMIN</code>, <code>MEDIA_ADMIN</code>, <code>MEDIA_MEMBER</code>, <code>CLUB_MEMBER</code>), and audit logs.</td>
      <td><code>/users</code><br /><code>/signin</code><br /><code>/register</code></td>
    </tr>
    <tr>
      <td><strong>9. Analytics Dashboard</strong></td>
      <td>Tracks public page views, match centre traffic, and visitor engagement across SPOURAL'27 public routes.</td>
      <td><code>/admin/analytics</code><br /><code>/api/analytics</code></td>
    </tr>
  </tbody>
</table>

---

<a id="showcase"></a>
## 2. Visual Feature Showcase

Sample creative &amp; sports media assets included in [`public/samples/`](./public/samples):

<table>
  <tr>
    <td align="center" width="33%">
      <img src="./public/samples/studio-poster.svg" alt="Creative Studio Poster Sample" width="100%" />
      <br /><strong>Creative Studio Templates</strong>
    </td>
    <td align="center" width="33%">
      <img src="./public/samples/cricket-cpl.svg" alt="Cricket Matchday Sample" width="100%" />
      <br /><strong>Cricket Matchday &amp; Scorecards</strong>
    </td>
    <td align="center" width="33%">
      <img src="./public/samples/football-cup.svg" alt="Football Bracket Sample" width="100%" />
      <br /><strong>Football &amp; Bracket Graphics</strong>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="./public/samples/volleyball-finals.svg" alt="Volleyball Finals Sample" width="100%" />
      <br /><strong>Finals &amp; Event Posters</strong>
    </td>
    <td align="center" width="33%">
      <img src="./public/samples/athletics-meet.svg" alt="Athletics Meet Sample" width="100%" />
      <br /><strong>Track &amp; Field Highlights</strong>
    </td>
    <td align="center" width="33%">
      <img src="./public/samples/video-reel.svg" alt="Video Highlights Sample" width="100%" />
      <br /><strong>Video Reel &amp; Media Wall</strong>
    </td>
  </tr>
</table>

---

<a id="tech-stack"></a>
## 3. Technology Stack

Verified directly against [`package.json`](./package.json):

<table>
  <thead>
    <tr>
      <th align="left">Layer</th>
      <th align="left">Technology</th>
      <th align="left">Version</th>
      <th align="left">Purpose</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Framework</strong></td>
      <td>Next.js (App Router + Turbopack)</td>
      <td><code>16.5.3</code></td>
      <td>SSR, public &amp; studio route groups, API route handlers</td>
    </tr>
    <tr>
      <td><strong>UI &amp; Styling</strong></td>
      <td>React &amp; Tailwind CSS</td>
      <td><code>19.3.1</code> / <code>4.3.3</code></td>
      <td>Responsive dark sports-tech UI &amp; component primitives</td>
    </tr>
    <tr>
      <td><strong>Language &amp; Validation</strong></td>
      <td>TypeScript &amp; Zod</td>
      <td><code>^5</code> / <code>4.6.7</code></td>
      <td>End-to-end type safety &amp; API payload validation</td>
    </tr>
    <tr>
      <td><strong>Auth &amp; Database</strong></td>
      <td>Supabase (<code>@supabase/supabase-js</code>, <code>@supabase/ssr</code>)</td>
      <td><code>2.121.0</code> / <code>0.12.7</code></td>
      <td>Authentication, Postgres, RLS policies, Realtime updates</td>
    </tr>
    <tr>
      <td><strong>Media Storage</strong></td>
      <td>Google Drive API (<code>googleapis</code>)</td>
      <td><code>191.0.0</code></td>
      <td>OAuth 2.0 resumable uploads, streaming, folder hierarchy &amp; quota</td>
    </tr>
    <tr>
      <td><strong>Design &amp; Imaging</strong></td>
      <td>Fabric.js &amp; Sharp</td>
      <td><code>7.4.0</code> / <code>0.35.6</code></td>
      <td>Interactive canvas editor &amp; server-side image conversion</td>
    </tr>
    <tr>
      <td><strong>Icons &amp; Deployment</strong></td>
      <td>Lucide React &amp; Vercel</td>
      <td><code>1.96.0</code></td>
      <td>Iconography &amp; serverless production hosting</td>
    </tr>
  </tbody>
</table>

---

<a id="architecture"></a>
## 4. Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│  Frontend (Next.js App Router + React 19)                                 │
│  • Public SPOURAL'27 Hub (/spoural/*)                                     │
│  • Authenticated Studio (/media, /upload, /studio, /events, /users)       │
└───────────────────────────────────┬───────────────────────────────────────┘
                                    │ Authenticated Cookie / API Requests
                                    ▼
┌───────────────────────────────────────────────────────────────────────────┐
│  Next.js API Routes (/api/*)                                              │
│  • Auth & RBAC enforcement (requireApiAuth, role guards)                  │
│  • Upload session & verification (/api/media/upload-session, /complete)   │
│  • Media streaming & Sharp downloads (/api/media/[id]/stream, /download)  │
│  • Official SPOURAL public JSON sync + caching (/api/public/spoural)      │
└───────────────┬───────────────────────────────────────────┬───────────────┘
                │                                           │
                ▼                                           ▼
┌───────────────────────────────────┐     ┌─────────────────────────────────┐
│  Supabase                         │     │  Google Drive (OAuth 2.0)       │
│  • Auth & session management      │     │  • Dedicated root folder        │
│  • Postgres metadata & fixtures   │     │  • Event / Sport / Match tree   │
│  • Row Level Security (RLS)       │     │  • Direct resumable PUT &       │
│  • Realtime score/board broadcasts│     │    8 MB chunked video uploads   │
└───────────────────────────────────┘     └─────────────────────────────────┘
```

- **Direct-to-Drive Media Path**: The browser requests a single-use resumable session URI from `/api/media/upload-session`, streams bytes directly to Google Drive (keeping OAuth credentials strictly server-side), and then confirms the `driveFileId` with `/api/media/complete` for metadata verification and Postgres registration.
- **Official SPOURAL Sync**: Public standings and match feeds are fetched server-side from public JSON endpoints, cached, and broadcast to connected clients via Supabase Realtime with polling fallback—without overwriting MAIDAN-managed records or exposing private keys.

---

<a id="structure"></a>
## 5. Project Structure

```text
.
├── public/
│   ├── docs/                       # Official schedule PDF reference
│   ├── samples/                    # Sample SVG sports media graphics
│   ├── studio-assets/              # Creative Studio starter assets
│   └── readme-hero.svg             # GitHub README hero banner
├── src/
│   ├── app/
│   │   ├── (public)/               # Public SPOURAL'27 pages (home, fixtures, live, leaderboard, media)
│   │   ├── (studio)/               # Authenticated studio pages (upload, media, studio, events, users)
│   │   ├── admin/                  # Analytics & sport-wise match management
│   │   ├── api/                    # Server-side API routes (auth, media, drive, spoural, analytics)
│   │   └── ...                     # Auth entry routes (/signin, /register, /invite, /auth/callback)
│   ├── components/                 # Reusable UI primitives, media previews, studio & scoreboard UI
│   ├── lib/
│   │   ├── auth.ts                 # Session & API auth helpers
│   │   ├── rbac.ts                 # Role & permission checks
│   │   ├── google-drive.ts         # OAuth 2.0 Drive client, resumable sessions, transient retries
│   │   ├── drive-folders.ts        # Idempotent Event / Sport / Match Drive folder hierarchy
│   │   ├── official-spoural-sync.ts# Public SPOURAL sync & normalization
│   │   ├── studio-templates.ts     # Template taxonomy & starter definitions
│   │   └── smart-alignment.ts      # Fabric.js snapping & guide engine
│   ├── types/                      # Shared TypeScript interfaces
│   └── proxy.ts                    # Route protection middleware
├── supabase/                       # Database schema & phased SQL migrations
├── .env.example                    # Safe environment variable template
└── package.json
```

---

<a id="features"></a>
## 6. Core Features

- **Media Upload Workflow**: Authenticated uploads validate MIME types, single-file limits, and batch/Drive storage quotas before initiating resumable Google Drive sessions and registering verified metadata in Supabase.
- **Bulk Uploads & Retry Recovery**:
  - Configurable parallel photo worker pool (`2x`–`4x` concurrency) with pre-batch destination folder resolution.
  - Single-flight Supabase session refresh (`refreshPromiseRef`) so concurrent `401` responses share one token refresh without invalidating each other.
  - Bounded exponential backoff with jitter for transient network/5xx errors, `file_hash` (`409`) and `drive_file_id` (`409`) duplicate guards, and preserved `driveFileId`s so **Retry Failed** / **Resume Unfinished** never duplicate Drive files.
- **Video Resumable Uploads**: Files over `12 MB` and all videos stream in `8 MB` chunks (`Content-Range` with `308` resume checks), skip in-browser `ArrayBuffer` SHA-256 hashing to protect mobile memory, and provide a **Choose from Files** fast-path on iPhone to avoid iOS Photos Picker iCloud/HEVC staging delays.
- **Creative Studio**: Multi-category sports template library, Fabric.js canvas editor with smart alignment guides, snap-to-grid, drag-and-drop Layers panel (visibility, lock, reorder), club/sponsor elements, and Sharp-backed image export.
- **Role-Based Access Control**: Enforces `SUPER_ADMIN`, `MEDIA_ADMIN`, `MEDIA_MEMBER`, and `CLUB_MEMBER` permissions across both UI routes and API endpoints, with administrator approval required for self-registered accounts.
- **Curated Publishing Workflow**: Uploaded media defaults to `PENDING_REVIEW`; administrators review, approve, and publish items to the public SPOURAL'27 Media Wall (`PUBLISHED`).
- **SPOURAL'27 Integration**: Dedicated public landing pages, CSPIT-AIML fixture filtering, sport-specific scorecards, live updates, and official leaderboard sync.

---

<a id="installation"></a>
## 7. Installation & Local Setup

### 1. Clone & Install

```bash
git clone https://github.com/the-jaypatel/maidan-sports-media-studio.git
cd maidan-sports-media-studio
npm install
```

### 2. Configure Environment Variables

Copy [`.env.example`](./.env.example) to `.env.local` and fill in your own project credentials:

```env
# App URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Google Drive OAuth 2.0 (Personal Google Drive)
GOOGLE_OAUTH_CLIENT_ID=
GOOGLE_OAUTH_CLIENT_SECRET=
GOOGLE_OAUTH_REDIRECT_URI=http://localhost:3000/api/google-drive/callback
GOOGLE_DRIVE_REFRESH_TOKEN=
GOOGLE_DRIVE_ROOT_FOLDER_ID=
```

### 3. Supabase & Google Drive Setup

1. **Supabase**: Create a Supabase project, run the base schema ([`supabase/schema.sql`](./supabase/schema.sql)) and required migrations in the SQL Editor, and enable Email/Password authentication.
2. **Google Drive OAuth 2.0**: Create an OAuth 2.0 Web Client in Google Cloud Console with the `https://www.googleapis.com/auth/drive.file` scope and add `http://localhost:3000/api/google-drive/callback` as an authorized redirect URI. Connect your Drive account as `SUPER_ADMIN` via `/storage` to populate `GOOGLE_DRIVE_REFRESH_TOKEN` and `GOOGLE_DRIVE_ROOT_FOLDER_ID`.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

<a id="database"></a>
## 8. Database & Migrations

All SQL scripts reside in [`supabase/`](./supabase):

<table>
  <thead>
    <tr>
      <th align="left">Migration File</th>
      <th align="left">Purpose</th>
      <th align="left">Production Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>schema.sql</code></td>
      <td>Core tables (<code>profiles</code>, <code>events</code>, <code>media_items</code>, <code>templates</code>, <code>storage_settings</code>, <code>audit_logs</code>) &amp; base RLS</td>
      <td><strong>Confirmed Applied</strong></td>
    </tr>
    <tr>
      <td><code>phase2_migration.sql</code></td>
      <td>Media hashes, Drive uniqueness constraint, sport categories &amp; indexes</td>
      <td><strong>Confirmed Applied</strong></td>
    </tr>
    <tr>
      <td><code>phase3_self_registration_migration.sql</code></td>
      <td><code>PENDING</code>/<code>REJECTED</code> statuses, self-registration trigger &amp; tightened RLS helpers</td>
      <td><strong>Confirmed Applied</strong></td>
    </tr>
    <tr>
      <td><code>phase4_creative_studio_migration.sql</code></td>
      <td>Creative Studio saved <code>designs</code> table &amp; template extensions</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase5_template_taxonomy_migration.sql</code></td>
      <td>Category → Content Type → Layout Variation template taxonomy</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase6_spoural27_fixtures_migration.sql</code></td>
      <td>SPOURAL'27 fixtures &amp; schedule tables</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase7_fixture_times_migration.sql</code></td>
      <td>Reporting &amp; match start/end time columns on fixtures</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase8_spoural27_expansion_migration.sql</code></td>
      <td>Curated <code>media_items</code> publishing workflow (<code>publish_status</code>, RLS), standings, Hall of Fame &amp; announcements</td>
      <td><strong>Confirmed Applied</strong></td>
    </tr>
    <tr>
      <td><code>phase9_sport_management_analytics.sql</code></td>
      <td>Sport-wise match management &amp; public visitor analytics tables</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase9a_visitor_analytics_only.sql</code></td>
      <td>Standalone visitor analytics tables (<code>analytics_page_views</code>, <code>analytics_active_sessions</code>) without <code>fixtures</code> dependency</td>
      <td><strong>Confirmed Applied</strong></td>
    </tr>
    <tr>
      <td><code>phase10_spoural27_master_dataset.sql</code></td>
      <td>Master 398-row sports &amp; cultural dataset support</td>
      <td>In Repository</td>
    </tr>
    <tr>
      <td><code>phase11_drive_folders_and_gallery.sql</code></td>
      <td><code>drive_folders</code> tracking table &amp; <code>drive_folder_id</code>/<code>fixture_id</code> links on <code>media_items</code></td>
      <td>In Repository (API includes schema-resilient fallback)</td>
    </tr>
  </tbody>
</table>

---

<div align="center">

### MAIDAN SPORTS MEDIA STUDIO
**Built for the game. Designed for the story.**

<p>
  <a href="https://github.com/the-jaypatel/maidan-sports-media-studio">GitHub Repository</a> •
  <a href="https://github.com/the-jaypatel/maidan-sports-media-studio/issues">Issues</a>
</p>

<sub>Independent platform built for MAIDAN Sports Club (AIML Department).</sub>

</div>
