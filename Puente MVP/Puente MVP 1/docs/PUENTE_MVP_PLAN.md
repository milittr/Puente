# Puente — MVP Product & Implementation Plan

> **Version:** 1.0 — March 10, 2026
> **Status:** Planning
> **Tagline:** A single source of truth for architecture and interior design projects.

---

## Table of Contents

1. [Product Vision](#1-product-vision)
2. [What's Already Built](#2-whats-already-built)
3. [Brand & Visual Identity](#3-brand--visual-identity)
4. [Typography](#4-typography)
5. [Color System](#5-color-system)
6. [Design System & Component Library](#6-design-system--component-library)
7. [Application Layout & Navigation](#7-application-layout--navigation)
8. [Page-by-Page Breakdown](#8-page-by-page-breakdown)
9. [Core Features — Detailed Specifications](#9-core-features--detailed-specifications)
10. [Database Schema Enhancements](#10-database-schema-enhancements)
11. [Notifications System](#11-notifications-system)
12. [File & Document Management](#12-file--document-management)
13. [Audit Trail System](#13-audit-trail-system)
14. [User Roles & Permissions](#14-user-roles--permissions)
15. [Implementation Phases](#15-implementation-phases)
16. [Tech Stack](#16-tech-stack)
17. [Non-Functional Requirements](#17-non-functional-requirements)

---

## 1. Product Vision

### Problem
Commercial interior designers and architects manage multiple projects simultaneously involving numerous stakeholders, contractors, approvals, and compliance requirements. Communication and decisions are scattered across meetings, emails, spreadsheets, and contractor platforms — causing teams to lose alignment, duplicate work, and spend late nights fixing avoidable mistakes.

### Core Pain Points
| # | Pain | Impact |
|---|------|--------|
| 1 | Teams lose alignment across projects | Updates shared informally; no single source of truth |
| 2 | No clear accountability | Task ownership and responsibility unclear |
| 3 | Communication is fragmented | Info scattered across emails, PDFs, chats, spreadsheets |
| 4 | Rework from missed updates | Teams work from outdated feedback |
| 5 | Hours spent on documentation | Decisions/approvals manually recorded for legal/compliance |
| 6 | Contractors use different platforms | Architects must coordinate across multiple external systems |

**Result:** Budgets go over, projects take longer, teams pull last-minute all-nighters fixing avoidable mistakes.

### Target Value Propositions
- **Reduce Coordination Overhead** — Reduce project coordination and update tracking time by ≥30%
- **Prevent Costly Rework** — Reduce design rework caused by missed updates by up to 40%
- **Automate Documentation** — Cut time spent documenting decisions, compliance and approvals by up to 50%
- **Minimize Project Risk** — Prevent costly delays and disputes with a clear, auditable record of decisions

### Target Customer Archetypes

**Commercial Interior Design Firms**
- Mid-size studios managing projects with multiple stakeholders, vendors, and contractors
- Office, hospitality, retail, and workplace interiors ($500K–$20M+ budgets)
- Senior designers and project managers coordinating design updates, material specs, vendor sourcing, and client approvals

**Architecture Firms**
- Firms managing long-term projects involving consultants, contractors, municipalities, and regulatory approvals
- Public, institutional, commercial, and mixed-use buildings ($5M–$100M+ budgets)
- Project architects and job captains coordinating drawings, consultant inputs, approvals, and construction documentation

---

## 2. What's Already Built

### Current State Assessment

| Component | Status | Quality | Notes |
|-----------|--------|---------|-------|
| Project listing & creation | ✅ Built | Basic | No edit/delete, no search/filter |
| Task management | ✅ Built | Basic | 5 status states, click-to-cycle, no drag-and-drop |
| Approval workflow | ✅ Built | Basic | Approve/Reject, no comments or multi-step |
| Activity audit log | ✅ Built | Basic | Displays feed, no filtering or search |
| Dashboard | ✅ Built | Basic | Project cards with overdue/pending counts |
| Supabase backend | ✅ Built | Basic | 4 tables, RLS enabled, public policies |
| Authentication | ❌ Missing | — | No login, no user accounts |
| File uploads | ❌ Missing | — | No document/drawing attachments |
| Notifications | ❌ Missing | — | No in-app or email notifications |
| Search & filtering | ❌ Missing | — | No way to search tasks, projects, or activity |
| User roles | ❌ Missing | — | Everyone has full access |
| Mobile responsiveness | ⚠️ Partial | — | Tailwind grid but not mobile-optimized |
| Settings/profile | ❌ Missing | — | No user preferences |

### Current Tech Stack
- **Frontend:** React 18 + TypeScript + Vite
- **Styling:** Tailwind CSS
- **Icons:** Lucide React
- **Backend:** Supabase (PostgreSQL + Auth + Storage + Realtime)
- **Hosting:** Not deployed (local dev only)

---

## 3. Brand & Visual Identity

### Brand Name: **Puente**
Spanish for "bridge" — connecting teams, stakeholders, and decisions across projects.

### Brand Personality
- **Professional** — Trusted by architects and designers managing multi-million dollar projects
- **Clean** — Minimal, functional design that doesn't compete with creative work
- **Warm** — Approachable, not cold enterprise software
- **Precise** — Every detail matters, just like in architecture

### Logo
- Wordmark: "Puente" in Inter Bold, 24px
- Optional icon: Abstract bridge/connection mark (future iteration)
- Primary placement: Top-left of header

### Aesthetic Direction
- **Inspiration:** Notion's cleanliness + Linear's precision + Asana's warmth
- **Feel:** Professional dashboard, not a colorful consumer app
- **Whitespace:** Generous — let content breathe
- **Borders:** Subtle, 1px gray borders (border-gray-200) — not heavy card shadows
- **Corners:** Rounded (8px / rounded-lg) for cards and buttons
- **Shadows:** Light and sparse — shadow-sm on elevated elements only
- **Density:** Comfortable spacing, not cramped — the UI should feel calm under deadline pressure

---

## 4. Typography

### Font Stack

| Role | Font | Weight | Usage |
|------|------|--------|-------|
| **Primary / UI** | [Inter](https://fonts.google.com/specimen/Inter) | 400, 500, 600, 700 | All UI text, body, labels, buttons |
| **Headings** | Inter | 600 (Semibold), 700 (Bold) | Page titles, section headers |
| **Monospace** | JetBrains Mono | 400 | Code references, IDs, timestamps (optional) |

### Type Scale

| Element | Size | Weight | Line Height | Color |
|---------|------|--------|-------------|-------|
| Page title (H1) | 28px / text-2xl | 700 (Bold) | 1.2 | gray-900 |
| Section header (H2) | 20px / text-xl | 600 (Semibold) | 1.3 | gray-900 |
| Card title (H3) | 16px / text-base | 600 (Semibold) | 1.4 | gray-800 |
| Body text | 14px / text-sm | 400 (Regular) | 1.5 | gray-700 |
| Small / captions | 12px / text-xs | 400 (Regular) | 1.4 | gray-500 |
| Button text | 14px / text-sm | 500 (Medium) | 1 | white or gray-700 |
| Badge text | 12px / text-xs | 500 (Medium) | 1 | Varies |
| Input label | 14px / text-sm | 500 (Medium) | 1.4 | gray-700 |
| Input value | 14px / text-sm | 400 (Regular) | 1.5 | gray-900 |

### Font Loading
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
```

```css
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}
```

---

## 5. Color System

### Primary Palette

| Name | Hex | Tailwind | Usage |
|------|-----|----------|-------|
| **Coral** (Primary) | `#FF6B58` | custom `coral-500` | Primary actions, brand accent, CTA buttons |
| Coral Light | `#FF8A7A` | custom `coral-400` | Hover states, gradients |
| Coral Dark | `#E5523F` | custom `coral-600` | Active/pressed states |
| Coral Subtle | `#FFF1EF` | custom `coral-50` | Light backgrounds, selection highlights |

### Neutral Palette

| Name | Hex | Tailwind | Usage |
|------|-----|----------|-------|
| White | `#FFFFFF` | `white` | Page background, card backgrounds |
| Gray 50 | `#F9FAFB` | `gray-50` | Alternate row backgrounds, sidebar bg |
| Gray 100 | `#F3F4F6` | `gray-100` | Page background, input backgrounds |
| Gray 200 | `#E5E7EB` | `gray-200` | Borders, dividers |
| Gray 300 | `#D1D5DB` | `gray-300` | Disabled states |
| Gray 500 | `#6B7280` | `gray-500` | Secondary text, captions, timestamps |
| Gray 700 | `#374151` | `gray-700` | Body text |
| Gray 900 | `#111827` | `gray-900` | Headings, primary text |

### Status Colors

| Status | Background | Text | Border | Icon |
|--------|-----------|------|--------|------|
| **To Do** | `gray-100` | `gray-700` | `gray-300` | Circle (empty) |
| **In Progress** | `blue-50` | `blue-700` | `blue-200` | ArrowRight / Loader |
| **Waiting for Approval** | `amber-50` | `amber-700` | `amber-200` | Clock |
| **Blocked** | `red-50` | `red-700` | `red-200` | AlertCircle |
| **Complete** | `green-50` | `green-700` | `green-200` | CheckCircle |
| **Overdue** | `red-600` bg | `white` text | — | AlertTriangle |

### Approval Status Colors

| Status | Background | Text | Icon |
|--------|-----------|------|------|
| **Pending** | `amber-50` | `amber-700` | Clock |
| **Approved** | `green-50` | `green-700` | CheckCircle |
| **Rejected** | `red-50` | `red-700` | XCircle |

### Phase Badge Colors

| Phase | Background | Text |
|-------|-----------|------|
| **SD** (Schematic Design) | `purple-100` | `purple-700` |
| **DD** (Design Development) | `blue-100` | `blue-700` |
| **CD** (Construction Documents) | `green-100` | `green-700` |
| **CA** (Contract Administration) | `orange-100` | `orange-700` |

### Dark Accents (from current design)
- Current card color `#8B3A3A` (burgundy) — **Replace** with white cards + coral accents for a cleaner, more professional look

### Tailwind Config Extension
```js
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        coral: {
          50: '#FFF1EF',
          100: '#FFE0DB',
          200: '#FFC1B7',
          300: '#FFA193',
          400: '#FF8A7A',
          500: '#FF6B58',
          600: '#E5523F',
          700: '#CC3926',
          800: '#992B1D',
          900: '#661C13',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
};
```

---

## 6. Design System & Component Library

### Buttons

| Variant | Background | Text | Border | Use Case |
|---------|-----------|------|--------|----------|
| **Primary** | `coral-500` | `white` | none | Main actions: "Create Project", "Save" |
| **Primary Hover** | `coral-600` | `white` | none | — |
| **Secondary** | `white` | `gray-700` | `gray-300` | Cancel, secondary actions |
| **Ghost** | `transparent` | `gray-600` | none | Inline actions, "Back" |
| **Danger** | `red-600` | `white` | none | Delete, destructive actions |
| **Disabled** | `gray-100` | `gray-400` | `gray-200` | — |

All buttons: `rounded-lg`, `px-4 py-2`, `text-sm font-medium`, `transition-colors duration-150`

### Cards
```
bg-white rounded-lg border border-gray-200 p-5
hover: border-gray-300 shadow-sm (for clickable cards)
```

### Badges / Pills
```
inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
```

### Form Inputs
```
w-full px-3 py-2 border border-gray-300 rounded-lg text-sm
focus: ring-2 ring-coral-500 ring-offset-1 border-coral-500 outline-none
placeholder: text-gray-400
```

### Modals / Slide-overs
- Background overlay: `bg-black/50 backdrop-blur-sm`
- Modal: `bg-white rounded-xl shadow-xl max-w-lg w-full p-6`
- Slide-over (for forms): slides in from right, `w-[480px]`

### Tables
- Header: `bg-gray-50 text-xs font-medium text-gray-500 uppercase tracking-wider`
- Rows: `border-b border-gray-100 hover:bg-gray-50`
- Cells: `px-4 py-3 text-sm`

### Empty States
- Centered illustration/icon
- Title: `text-gray-900 font-semibold`
- Description: `text-gray-500 text-sm`
- CTA button

### Loading States
- Skeleton shimmer placeholders (gray-200 animated)
- Spinner: coral-500 animated SVG

### Toast Notifications
- Position: bottom-right
- Auto-dismiss: 4 seconds
- Types: success (green), error (red), info (blue), warning (amber)

---

## 7. Application Layout & Navigation

### Layout Structure
```
┌─────────────────────────────────────────────────────────┐
│  Sidebar (240px, collapsible)  │  Main Content Area      │
│                                │                         │
│  [Logo]                        │  [Breadcrumb]           │
│                                │  [Page Title + Actions] │
│  ── Navigation ──              │                         │
│  📊 Dashboard                  │  [Page Content]         │
│  📁 Projects                   │                         │
│  ✅ My Tasks                   │                         │
│  📋 Approvals                  │                         │
│  📄 Documents                  │                         │
│  🔔 Notifications              │                         │
│                                │                         │
│  ── Settings ──                │                         │
│  ⚙️ Settings                   │                         │
│                                │                         │
│  [User Avatar + Name]          │                         │
└─────────────────────────────────────────────────────────┘
```

### Sidebar
- Width: 240px (desktop), collapsible to 64px (icon-only)
- Background: `white` with right border `border-gray-200`
- Active item: `bg-coral-50 text-coral-600 font-medium` with left `border-l-2 border-coral-500`
- Inactive item: `text-gray-600 hover:bg-gray-50`
- Mobile: overlay slide-in with backdrop

### Top Bar (within main content)
- Breadcrumb: `text-sm text-gray-500` with `/` separators
- Page title left-aligned, action buttons right-aligned
- Optional search bar (centered or right-aligned)

### Navigation Pages
1. **Dashboard** — `/` — Overview of all activity
2. **Projects** — `/projects` — List of all projects
3. **Project Detail** — `/projects/:id` — Single project view with tabs
4. **My Tasks** — `/tasks` — All tasks assigned to current user
5. **Approvals** — `/approvals` — All pending/completed approvals
6. **Documents** — `/documents` — File browser across all projects
7. **Notifications** — `/notifications` — Notification center
8. **Settings** — `/settings` — User profile and preferences

---

## 8. Page-by-Page Breakdown

### 8.1 — Dashboard (`/`)

**Purpose:** At-a-glance overview of everything that needs attention.

**Layout:**
```
┌────────────────────────────────────────────┐
│  Good morning, [Name]           [Search]   │
├──────────┬──────────┬──────────┬──────────┤
│ Active   │ Overdue  │ Pending  │ Due This │
│ Projects │ Tasks    │ Approvals│ Week     │
│   12     │   4      │   7      │   15     │
├──────────┴──────────┴──────────┴──────────┤
│                                            │
│  My Tasks Due Soon           (View All →)  │
│  ┌──────────────────────────────────────┐  │
│  │ Task title  │ Project │ Due │ Status │  │
│  │ Task title  │ Project │ Due │ Status │  │
│  │ Task title  │ Project │ Due │ Status │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  Pending Approvals           (View All →)  │
│  ┌──────────────────────────────────────┐  │
│  │ Approval title │ Project │ Requestor │  │
│  └──────────────────────────────────────┘  │
│                                            │
│  Recent Activity             (View All →)  │
│  ┌──────────────────────────────────────┐  │
│  │ User did X on Project Y   ·  2m ago  │  │
│  │ User did X on Project Y   ·  1h ago  │  │
│  └──────────────────────────────────────┘  │
└────────────────────────────────────────────┘
```

**Components:**
- Stat cards row (4 KPIs)
- My upcoming tasks table (max 5, sorted by due date)
- Pending approvals list (max 5)
- Recent activity feed (max 10)
- Each section has a "View All →" link

---

### 8.2 — Projects List (`/projects`)

**Purpose:** Browse, search, and filter all projects.

**Layout:**
```
┌──────────────────────────────────────────────┐
│  Projects              [Search] [+ Project]  │
│                                              │
│  [All] [Active] [On Hold] [Completed]        │
│                                              │
│  ┌─────────────────────────────────────────┐ │
│  │ Project Name    │ Client  │ Phase │ ... │ │
│  │ Downtown Office │ TechCo  │  DD   │ ... │ │
│  │ Boutique Hotel  │ HospGrp │  CD   │ ... │ │
│  └─────────────────────────────────────────┘ │
│                                              │
│  Toggle: [Grid View] [List View]             │
└──────────────────────────────────────────────┘
```

**Features:**
- Search bar: filter by project name or client
- Status filter tabs: All / Active / On Hold / Completed
- View toggle: Card grid (current) or Table list
- Sort by: Name, Date Created, Phase, Budget
- Each project card/row shows: name, client, phase badge, task count, overdue count, pending approvals, budget
- "+ New Project" button opens a slide-over form

**New Project Form (Slide-over):**
- Project Name (required)
- Client Name (required)
- Phase: SD / DD / CD / CA (dropdown)
- Status: Active / On Hold (dropdown)
- Budget (optional, currency input)
- Description (optional, textarea)
- Address / Location (optional)

---

### 8.3 — Project Detail (`/projects/:id`)

**Purpose:** Everything about one project in one place.

**Layout:**
```
┌──────────────────────────────────────────────┐
│  ← Back to Projects                          │
│                                              │
│  Downtown Office Renovation                  │
│  TechCorp Inc. · DD Phase · Active           │
│  Budget: $2,500,000                          │
│                                              │
│  [Tasks] [Approvals] [Documents] [Activity]  │
├──────────────────────────────────────────────┤
│                                              │
│  (Tab content rendered here)                 │
│                                              │
│  ┌─── Project Summary Sidebar ────────────┐  │
│  │ Created: Mar 1, 2026                   │  │
│  │ Last Updated: Mar 10, 2026             │  │
│  │ Tasks: 12 total · 3 overdue            │  │
│  │ Approvals: 2 pending                   │  │
│  │ Team: 5 members                        │  │
│  │ Documents: 8 files                     │  │
│  └────────────────────────────────────────┘  │
└──────────────────────────────────────────────┘
```

**Tabs:**

**Tasks Tab:**
- Filter by status, assignee, phase
- Sortable table or Kanban-style columns
- Inline status updates (click to change)
- Quick-add task row at bottom
- Expandable task rows showing description, attachments, audit trail

**Approvals Tab:**
- Filter by status (Pending / Approved / Rejected)
- Approve/Reject with required comment
- Shows approval history and timestamps
- Link approvals to specific tasks

**Documents Tab:**
- File grid or list view
- Upload via drag-and-drop or button
- Filter by file type (PDF, DWG, images)
- Preview PDFs and images inline
- Files linked to tasks or standalone

**Activity Tab:**
- Full chronological activity log
- Filter by activity type
- Search within activity
- Shows all task changes, approval actions, file uploads, comments

---

### 8.4 — My Tasks (`/tasks`)

**Purpose:** Personal task view across all projects.

**Layout:**
```
┌──────────────────────────────────────────────┐
│  My Tasks                        [+ Task]    │
│                                              │
│  ── Overdue (3) ──                           │
│  🔴 Task name · Project · Due Mar 8          │
│  🔴 Task name · Project · Due Mar 7          │
│                                              │
│  ── Due This Week (5) ──                     │
│  🟡 Task name · Project · Due Mar 12         │
│                                              │
│  ── Upcoming ──                              │
│  ⚪ Task name · Project · Due Mar 20         │
│                                              │
│  ── Completed ──                             │
│  ✅ Task name · Project · Completed Mar 9    │
└──────────────────────────────────────────────┘
```

**Features:**
- Grouped by: Overdue / Due This Week / Upcoming / Completed
- Filter by project, status, phase
- Click task to navigate to project detail
- Quick status toggle inline

---

### 8.5 — Approvals Center (`/approvals`)

**Purpose:** All approvals across all projects in one place.

**Sections:**
- **Needs My Action** — Approvals waiting for current user
- **Waiting on Others** — Approvals the user submitted
- **Recently Completed** — Last 30 days of approved/rejected items

Each approval shows: title, project, requestor, date requested, status, and action buttons.

---

### 8.6 — Documents (`/documents`)

**Purpose:** Centralized file browser spanning all projects.

**Features:**
- Browse by project or view all
- Search by filename
- Filter by type: PDF, DWG, Images, Spreadsheets, Other
- Upload files (with project and optional task association)
- File preview for PDFs and images
- Download individual files
- Shows: filename, project, uploaded by, date, size, linked task

---

### 8.7 — Notifications (`/notifications`)

**Purpose:** Notification center for all updates relevant to the user.

**Features:**
- Unread / All toggle
- Grouped by: Today, Yesterday, This Week, Older
- Click notification to navigate to relevant item
- Mark as read (individual or all)
- Notification types: task assigned, status changed, approval needed, approval decided, comment added, file uploaded, deadline approaching

---

### 8.8 — Settings (`/settings`)

**Purpose:** User profile and preferences.

**Sections:**
- **Profile**: Name, email, role, avatar
- **Notifications**: Email notification preferences, in-app notification preferences
- **Display**: Theme preference (future: dark mode)
- **Team** (admin only): Invite members, manage roles

---

## 9. Core Features — Detailed Specifications

### 9.1 — Centralized Task & Decision Tracking

**Task Properties:**
| Field | Type | Required | Notes |
|-------|------|----------|-------|
| Title | text | Yes | Max 200 chars |
| Description | rich text | No | Markdown support |
| Status | enum | Yes | To Do, In Progress, Waiting for Approval, Blocked, Complete |
| Phase | enum | Yes | SD, DD, CD, CA |
| Assigned To | user reference | Yes | Select from team members |
| Due Date | date | No | Shows overdue badge when past |
| Priority | enum | No | Low, Medium, High, Urgent |
| Project | reference | Yes | Parent project |
| Linked Approval | reference | No | Connect to an approval |
| Attachments | files | No | PDFs, images, drawings |
| Tags | text[] | No | Freeform labels |

**Task Behaviors:**
- Status change logs an activity entry automatically
- Overdue tasks highlighted with red badge
- Blocked tasks require a reason (stored as comment)
- "Waiting for Approval" links to an approval record
- Tasks can be reordered by drag-and-drop (future)
- Assignee change triggers notification to new assignee

**Decision Tracking:**
- Decisions are recorded as special activity entries on tasks
- Fields: decision text, made by, date, context/rationale
- Decisions are non-editable once recorded (append-only for audit integrity)
- Can be linked to approvals

---

### 9.2 — Audit Trail / Backtrack Ability

**What Gets Logged:**
| Event | Fields Captured |
|-------|----------------|
| Task created | Who, what, when, initial values |
| Task status changed | Who, old status, new status, when |
| Task reassigned | Who reassigned, old assignee, new assignee |
| Task details edited | Who, which fields changed, old/new values |
| Approval requested | Who requested, what, when |
| Approval decided | Who decided, approve/reject, comment, when |
| File uploaded | Who uploaded, filename, linked task/project, when |
| File deleted | Who deleted, filename, when |
| Comment added | Who, on which task/approval, content, when |
| Project created | Who, project details, when |
| Project status changed | Who, old/new status, when |

**Audit Trail UI:**
- Timeline view within each project (Activity tab)
- Global activity feed on Dashboard
- Filter by: user, action type, date range
- Each entry shows: avatar, user name, action description, timestamp, link to relevant item
- **Non-deletable** — audit entries cannot be removed or edited

**Timestamp Format:**
- Relative for recent: "2m ago", "3h ago", "Yesterday"
- Absolute after 7 days: "Mar 3, 2026 at 2:15 PM"

---

### 9.3 — Document & Drawing Attachments

**Supported File Types:**
| Category | Extensions | Max Size |
|----------|-----------|----------|
| Documents | PDF, DOCX, XLSX | 50 MB |
| Drawings | DWG, DXF, DGN | 100 MB |
| Images | JPG, PNG, WEBP, SVG | 25 MB |
| Presentations | PPTX, KEY | 50 MB |
| Archives | ZIP | 100 MB |

**Upload Behaviors:**
- Drag-and-drop zone on task detail and documents page
- Click-to-upload button alternative
- Multi-file upload support
- Upload progress indicator
- Files stored in Supabase Storage with project-based folder structure

**File Organization:**
```
/projects/{project_id}/
  /general/         — Project-level files
  /tasks/{task_id}/ — Task-specific attachments
```

**File Metadata (stored in DB):**
| Field | Type |
|-------|------|
| id | uuid |
| project_id | uuid |
| task_id | uuid (nullable) |
| filename | text |
| file_type | text |
| file_size | integer (bytes) |
| storage_path | text |
| uploaded_by | text |
| created_at | timestamptz |

**Preview:**
- PDF: Inline viewer (PDF.js or iframe)
- Images: Lightbox preview
- Others: Download link with file icon

---

### 9.4 — Internal Notifications

**Notification Triggers:**

| Event | Who Gets Notified |
|-------|-------------------|
| Task assigned to you | Assignee |
| Task you own changes status | Task creator |
| Approval needs your action | Approver |
| Your approval was decided | Requestor |
| Comment on your task | Task assignee + creator |
| Task due in 24 hours | Assignee |
| Task overdue | Assignee + project manager |
| File uploaded to your project | All project members |

**Notification Channels (MVP):**
1. **In-app** — Bell icon with unread count badge in sidebar, notification dropdown, and full notification page
2. **Email** (Phase 2) — Digest or real-time email notifications

**Notification Data Model:**
| Field | Type |
|-------|------|
| id | uuid |
| user_id | uuid |
| type | text (enum) |
| title | text |
| message | text |
| link | text (internal URL) |
| read | boolean |
| created_at | timestamptz |

**Real-time:** Use Supabase Realtime subscriptions to push notifications to connected clients instantly.

---

### 9.5 — Dashboard & Overview

**KPI Cards (top row):**
1. **Active Projects** — Count of projects with status "Active"
2. **Overdue Tasks** — Count of incomplete tasks past due date
3. **Pending Approvals** — Count of approvals in "Pending" status
4. **Due This Week** — Count of tasks due within the next 7 days

Each card: large number, label, subtle trend indicator (up/down arrow with % change vs. last week — Phase 2)

**Sections:**
1. My upcoming tasks (max 5, sortable)
2. Pending approvals requiring action (max 5)
3. Recent activity feed (max 10 items)
4. Project health overview (mini cards showing each project's status)

---

## 10. Database Schema Enhancements

### New Tables Needed

```sql
-- User profiles (linked to Supabase Auth)
CREATE TABLE profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  full_name text NOT NULL,
  email text NOT NULL,
  avatar_url text,
  role text NOT NULL DEFAULT 'member', -- 'admin', 'manager', 'member', 'viewer'
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Project membership (who belongs to which project)
CREATE TABLE project_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'member', -- 'owner', 'manager', 'member', 'viewer'
  created_at timestamptz DEFAULT now(),
  UNIQUE(project_id, user_id)
);

-- File attachments
CREATE TABLE documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  filename text NOT NULL,
  file_type text NOT NULL,
  file_size integer NOT NULL,
  storage_path text NOT NULL,
  uploaded_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

-- Comments on tasks and approvals
CREATE TABLE comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id uuid REFERENCES tasks(id) ON DELETE CASCADE,
  approval_id uuid REFERENCES approvals(id) ON DELETE CASCADE,
  user_id uuid REFERENCES profiles(id),
  content text NOT NULL,
  created_at timestamptz DEFAULT now(),
  CHECK (
    (task_id IS NOT NULL AND approval_id IS NULL) OR
    (task_id IS NULL AND approval_id IS NOT NULL)
  )
);

-- Notifications
CREATE TABLE notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  link text,
  read boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Decisions (append-only audit records)
CREATE TABLE decisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid REFERENCES projects(id) ON DELETE CASCADE,
  task_id uuid REFERENCES tasks(id) ON DELETE SET NULL,
  approval_id uuid REFERENCES approvals(id) ON DELETE SET NULL,
  decision_text text NOT NULL,
  rationale text,
  made_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);
```

### Schema Modifications to Existing Tables

```sql
-- Add to projects table
ALTER TABLE projects ADD COLUMN description text DEFAULT '';
ALTER TABLE projects ADD COLUMN location text DEFAULT '';

-- Add to tasks table
ALTER TABLE tasks ADD COLUMN priority text DEFAULT 'Medium';
ALTER TABLE tasks ADD COLUMN assigned_to_id uuid REFERENCES profiles(id);
ALTER TABLE tasks ADD COLUMN created_by_id uuid REFERENCES profiles(id);

-- Add to approvals table
ALTER TABLE approvals ADD COLUMN requested_by_id uuid REFERENCES profiles(id);
ALTER TABLE approvals ADD COLUMN approver_id uuid REFERENCES profiles(id);
ALTER TABLE approvals ADD COLUMN rejection_reason text;

-- Add to activities table
ALTER TABLE activities ADD COLUMN user_id uuid REFERENCES profiles(id);
ALTER TABLE activities ADD COLUMN metadata jsonb DEFAULT '{}';
```

---

## 11. Notifications System

### Architecture

```
User Action (e.g., status change)
  → Supabase Database Trigger / Edge Function
    → Insert into notifications table
      → Supabase Realtime pushes to connected client
        → Bell icon badge updates
        → Toast notification appears
```

### MVP Implementation
1. **Database trigger:** PostgreSQL function fires on task/approval changes, inserts notification rows
2. **Realtime subscription:** Client subscribes to `notifications` table filtered by `user_id`
3. **UI:** Bell icon in sidebar with unread count, dropdown with recent notifications, dedicated page for all

---

## 12. File & Document Management

### Supabase Storage Setup
- Create bucket: `project-files`
- Folder structure: `{project_id}/{general|tasks}/{task_id}/`
- RLS policies: users can read/write files for projects they're members of

### Upload Flow
1. User clicks "Upload" or drags file onto drop zone
2. Client validates file type and size
3. File uploaded to Supabase Storage
4. Metadata row inserted into `documents` table
5. Activity entry logged
6. Notifications sent to project members

### File Preview
- **PDF:** Rendered inline using `<iframe>` or react-pdf
- **Images:** Displayed inline with lightbox zoom
- **Other:** Download button with file type icon

---

## 13. Audit Trail System

### Implementation Approach

**Option A (MVP — Application-level logging):**
- Every mutation function (create task, update status, etc.) also inserts an activity row
- Simple, works with current architecture
- Risk: if a mutation succeeds but activity insert fails, trail is incomplete

**Option B (Future — Database triggers):**
- PostgreSQL triggers on INSERT/UPDATE/DELETE automatically generate activity rows
- Guaranteed consistency
- More complex to set up

**MVP goes with Option A**, migrating to Option B as the product matures.

### Activity Entry Format
```json
{
  "id": "uuid",
  "project_id": "uuid",
  "activity_type": "task_status_changed",
  "description": "changed task \"Finalize floor plans\" from In Progress to Complete",
  "user_name": "Sarah Chen",
  "user_id": "uuid",
  "metadata": {
    "task_id": "uuid",
    "old_status": "In Progress",
    "new_status": "Complete"
  },
  "created_at": "2026-03-10T14:30:00Z"
}
```

---

## 14. User Roles & Permissions

### Role Definitions

| Role | Description | Permissions |
|------|-------------|-------------|
| **Admin** | Firm owner or IT lead | Full access: manage team, billing, all projects |
| **Manager** | Project lead / senior designer | Create projects, manage tasks, approve, manage team on their projects |
| **Member** | Designer, architect, coordinator | View projects they're on, update assigned tasks, upload files, request approvals |
| **Viewer** | Client or external stakeholder | Read-only access to specific projects, can approve/reject assigned approvals |

### MVP Simplification
For MVP, implement two tiers:
1. **Team Member** — full read/write on all projects
2. **Viewer** — read-only access

Full role-based access control (RBAC) in Phase 2.

---

## 15. Implementation Phases

### 3-HOUR VIBE CODE SPRINT

> **Goal:** Transform the basic scaffold into a polished, impressive product demo.
> **Philosophy:** Visual impact first. Every page should feel like a real product someone would pay for.
> **What "done" looks like:** Someone can click through every page, see real data, and think "this is legit."

---

### Sprint Block 1 — Brand Foundation (45 min)
> Goal: The app should look completely different after this block. Sidebar, fonts, colors, layout.

| # | Task | Time | Details |
|---|------|------|---------|
| 1.1 | Install dependencies | 2 min | `react-router-dom`, `date-fns`, `react-hot-toast` |
| 1.2 | Update `tailwind.config.js` | 3 min | Add coral color palette, Inter font family |
| 1.3 | Update `index.html` | 2 min | Add Inter Google Font `<link>`, update `<title>` |
| 1.4 | Update `index.css` | 2 min | Font smoothing, base styles, scrollbar styling |
| 1.5 | Build `Sidebar.tsx` | 15 min | 240px sidebar, logo, nav items with Lucide icons, active states (coral-50 bg + coral-600 text + left border), user avatar area at bottom, collapsible |
| 1.6 | Build `Layout.tsx` | 5 min | Sidebar + main content wrapper with `bg-gray-50` background, page header area |
| 1.7 | Set up React Router | 10 min | Routes for: `/` (Dashboard), `/projects` (list), `/projects/:id` (detail), `/tasks`, `/approvals`, `/documents`, `/notifications`, `/settings` |
| 1.8 | Wire up `App.tsx` | 5 min | Replace current single-page setup with Router + Layout. Move data seeding to a hook. |

**Checkpoint:** App loads with sidebar navigation, clicking nav items switches pages, coral branding visible. Looks like a real SaaS product.

---

### Sprint Block 2 — Dashboard & Projects (60 min)
> Goal: The two most-seen pages look incredible. Dashboard = executive overview. Projects = command center.

| # | Task | Time | Details |
|---|------|------|---------|
| 2.1 | Build `Dashboard.tsx` (new) | 25 min | Greeting ("Good morning"), 4 KPI stat cards in a row (Active Projects, Overdue Tasks, Pending Approvals, Due This Week — each with icon, count, label, subtle background color). Below: 3-column grid with "Tasks Due Soon" table (5 rows), "Pending Approvals" list (5 rows), "Recent Activity" feed (10 items). Each section has card wrapper + "View all →" link. |
| 2.2 | Build `ProjectCard.tsx` (redesign) | 10 min | White card, subtle border, hover shadow. Project name (semibold), client (gray-500), phase badge (colored pill), budget formatted. Bottom row: task count, overdue count (red if >0), pending approvals (amber if >0). |
| 2.3 | Build `ProjectsPage.tsx` | 15 min | Page title + "New Project" coral button. Search input. Filter tabs: All / Active / On Hold / Completed. Grid of ProjectCards (3-col). New project slide-over form. |
| 2.4 | Build stat card component | 5 min | Reusable: icon (Lucide), big number, label, colored icon background circle. |
| 2.5 | Seed more realistic data | 5 min | 5-6 projects with varied statuses, 15+ tasks, variety of overdue/upcoming dates. Makes every page feel alive. |

**Checkpoint:** Dashboard shows real numbers, clicking a stat card or "View all" navigates. Projects page has working search and filter tabs. Feels like a product with traction.

---

### Sprint Block 3 — Project Detail & Tasks (45 min)
> Goal: Drilling into a project feels comprehensive and professional.

| # | Task | Time | Details |
|---|------|------|---------|
| 3.1 | Rebuild `ProjectDetail.tsx` | 20 min | Back button → breadcrumb. Project header: name (H1), client + phase badge + status badge inline. Budget displayed. 4 mini stat boxes (same style as dashboard but smaller): total tasks, in progress, waiting approval, overdue. Tabbed content: Tasks / Approvals / Activity / Documents. |
| 3.2 | Rebuild `TaskList.tsx` | 15 min | Table layout: checkbox-style status dot, title (semibold), assignee, due date, phase badge, priority badge. Color-coded row left-border by status. Hover row highlight. Expandable rows (click to show description). "Add Task" button opens inline form or modal. |
| 3.3 | Rebuild `ApprovalList.tsx` | 10 min | Card-per-approval layout. Status icon + colored bar on left. Title, description, approver, date. Approve (green) / Reject (red) buttons for pending items. Approved items show green check + timestamp. |

**Checkpoint:** Full project drill-down works. Tabs switch cleanly. Task and approval lists look polished. The detail page alone could demo the product.

---

### Sprint Block 4 — Remaining Pages & Polish (30 min)
> Goal: Every sidebar link leads somewhere real. Empty states are designed. The app feels complete.

| # | Task | Time | Details |
|---|------|------|---------|
| 4.1 | Build `MyTasksPage.tsx` | 8 min | Grouped sections: Overdue (red header), Due This Week (amber), Upcoming (gray), Completed (green). Each task row shows project name + task title + due date + status badge. Click navigates to project. |
| 4.2 | Build `ApprovalsPage.tsx` | 7 min | Tabs: Needs Action / Waiting on Others / Completed. Same approval cards as project detail. Cross-project view. |
| 4.3 | Build `DocumentsPage.tsx` | 5 min | Placeholder with drag-and-drop upload area (dashed border, icon, "Drop files here or click to upload" text). File list with mock entries showing filename, project, date, type icon. "Coming soon" feel but designed. |
| 4.4 | Build `NotificationsPage.tsx` | 5 min | Grouped: Today / Yesterday / This Week. Notification items with icon, text, timestamp, unread dot. Bell icon in sidebar shows count badge. |
| 4.5 | Build `SettingsPage.tsx` | 5 min | Profile card (avatar placeholder, name, email, role). Notification preferences toggles (visual only). Clean sections with dividers. |

**Checkpoint:** Every page exists and looks intentional. No blank screens. No "under construction" vibes.

---

### Sprint Block 5 — Final Polish (15 min)
> Goal: Smooth transitions, consistent spacing, professional feel.

| # | Task | Time | Details |
|---|------|------|---------|
| 5.1 | Page transitions | 3 min | Subtle fade-in on page change using CSS transitions |
| 5.2 | Loading states | 3 min | Skeleton shimmer on dashboard cards while data loads |
| 5.3 | Empty states | 3 min | When no projects/tasks: centered icon + message + CTA. Per brand guidelines. |
| 5.4 | Toast notifications | 3 min | Wire up react-hot-toast for task/approval actions (e.g., "Task updated", "Approval submitted") |
| 5.5 | Final QA pass | 3 min | Click through every page, check spacing, fix any visual issues |

**End state:** A polished, branded, multi-page SaaS application that looks like it has a team of 5 behind it.

---

### What We're NOT Doing (Save for Later)
- Supabase Auth / login screen (would take the full 3 hours alone)
- Real file uploads to Supabase Storage
- Email notifications
- Database triggers for audit trail
- Real-time Supabase subscriptions
- Role-based access control
- Deployment to Vercel
- Mobile-first responsive overhaul

---

## 16. Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | React 18 + TypeScript | Already in use, strong ecosystem |
| **Build** | Vite | Already in use, fast HMR |
| **Styling** | Tailwind CSS | Already in use, rapid UI development |
| **Icons** | Lucide React | Already in use, clean consistent icons |
| **Routing** | React Router v6 | Standard for React SPAs, needed for multi-page nav |
| **State** | React Context + hooks | Simple, no external state library needed for MVP |
| **Backend** | Supabase | Already in use: Auth, DB, Storage, Realtime, Edge Functions |
| **Database** | PostgreSQL (via Supabase) | Already in use, robust relational DB |
| **File Storage** | Supabase Storage | Built-in, S3-compatible, RLS support |
| **Realtime** | Supabase Realtime | Built-in, WebSocket-based, table-level subscriptions |
| **Deployment** | Vercel | Zero-config for Vite/React, free tier, custom domains |
| **PDF Viewer** | react-pdf (future) | For inline PDF previewing |
| **Rich Text** | TipTap or Markdown (future) | For task descriptions and comments |

### New Dependencies to Add
```json
{
  "react-router-dom": "^6.x",
  "react-dropzone": "^14.x",
  "react-hot-toast": "^2.x",
  "date-fns": "^3.x"
}
```

---

## 17. Non-Functional Requirements

| Requirement | Target |
|-------------|--------|
| **Page Load** | < 2 seconds on 4G connection |
| **Time to Interactive** | < 3 seconds |
| **Lighthouse Score** | > 90 (Performance, Accessibility) |
| **Browser Support** | Chrome, Firefox, Safari, Edge (latest 2 versions) |
| **Mobile** | Responsive down to 375px width (phone) |
| **Uptime** | 99.5% (Supabase + Vercel SLAs) |
| **Data Backup** | Supabase automated daily backups |
| **Security** | Supabase RLS on all tables, auth-gated access |
| **Max File Size** | 100 MB per file |
| **Max Storage** | 1 GB per project (MVP) |
| **Concurrent Users** | Support 50 simultaneous users (MVP) |

---

*This document is the living blueprint for Puente MVP. Update it as decisions are made and requirements evolve.*
