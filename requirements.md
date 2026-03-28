# Requirements Document
## ระบบบริหารจัดการ Task แบบทีม (Team Task Management System)
> Mini Jira / Trello Clone — Next.js Fullstack

**Version:** 1.0.0
**Date:** 2026-03-28
**Status:** Draft

---

## 1. Project Overview

A web-based team task management system with a modern **Liquid Glass** UI aesthetic. The system supports both Kanban and Scrum workflows, enabling teams to plan, assign, track, and collaborate on tasks in real time. Inspired by Trello and Jira, but designed to be lightweight and visually distinct.

---

## 2. Goals & Objectives

- Provide a unified workspace for teams to manage tasks across projects
- Support both Kanban (continuous flow) and Scrum (sprint-based) methodologies
- Deliver a visually polished, Liquid Glass-styled interface
- Enable real-time collaboration through comments, notifications, and activity logs
- Enforce role-based access control at the workspace and project level

---

## 3. Target Users

| Role    | Description                                                   |
|---------|---------------------------------------------------------------|
| Admin   | Full control over workspace, projects, members, and settings  |
| Member  | Can create, edit, assign, and comment on tasks                |
| Viewer  | Read-only access; can view boards, tasks, and comments        |

---

## 4. Tech Stack

| Layer          | Technology                          |
|----------------|-------------------------------------|
| Framework      | Next.js 14+ (App Router, fullstack) |
| Language       | TypeScript                          |
| Styling        | Tailwind CSS + custom Liquid Glass  |
| Auth           | NextAuth.js (Email + Google OAuth)  |
| Database       | PostgreSQL (via Prisma ORM)         |
| File Storage   | AWS S3 / Supabase Storage           |
| Real-time      | Pusher / Socket.io / SSE            |
| Deployment     | Vercel (recommended)                |

---

## 5. Authentication & Authorization

### 5.1 Authentication Methods
- **Email/Password** — register, login, forgot password, email verification
- **Social Login** — Google OAuth 2.0 (via NextAuth.js)

### 5.2 Role-Based Access Control (RBAC)

| Permission                  | Admin | Member | Viewer |
|-----------------------------|:-----:|:------:|:------:|
| Create / delete project     | ✅    | ❌     | ❌     |
| Invite / remove members     | ✅    | ❌     | ❌     |
| Change member roles         | ✅    | ❌     | ❌     |
| Create / edit / delete task | ✅    | ✅     | ❌     |
| Assign task to member       | ✅    | ✅     | ❌     |
| Add comments                | ✅    | ✅     | ❌     |
| Attach files                | ✅    | ✅     | ❌     |
| View boards & tasks         | ✅    | ✅     | ✅     |
| View comments & activity    | ✅    | ✅     | ✅     |

---

## 6. Core Features

### 6.1 Workspace & Projects
- Users can create one or more **Workspaces**
- Each workspace contains multiple **Projects**
- Each project has its own board, members, and settings
- Project types: `Kanban` or `Scrum`

---

### 6.2 Kanban Board
- Columns represent workflow stages (e.g., To Do → In Progress → Review → Done)
- Admin/Member can create, rename, reorder, and delete columns
- Drag-and-drop cards between columns (using `@dnd-kit` or similar)
- WIP (Work In Progress) limit per column (optional, configurable)
- Card quick-preview on hover; full detail modal on click

---

### 6.3 Scrum Board
- **Backlog** view — ordered list of all unscheduled tasks
- **Sprint** management — create sprints with start/end dates
- Move tasks from backlog into active sprint
- Sprint board with Kanban-style columns
- Sprint completion flow — move incomplete tasks back to backlog or to next sprint
- Velocity chart on sprint completion (in Dashboard)

---

### 6.4 Task Management

Each task card contains:

| Field           | Details                                                          |
|-----------------|------------------------------------------------------------------|
| Title           | Required, plain text                                             |
| Description     | Rich text (Markdown or WYSIWYG)                                  |
| Status          | Tied to column (Kanban) or sprint column (Scrum)                 |
| Priority        | None / Low / Medium / High / Critical (color-coded)              |
| Labels / Tags   | Custom color labels per project                                  |
| Assignees       | Multiple members can be assigned                                 |
| Due Date        | Date picker with overdue indicator                               |
| File Attachments| Upload images, PDFs, docs (max 25 MB per file)                   |
| Comments        | Threaded comments with @mentions                                 |
| Activity Log    | Automated log of all changes (who did what and when)            |
| Sub-tasks       | Checklist-style child tasks with progress indicator              |
| Estimated Time  | Optional story points (Scrum) or hours                           |

---

### 6.5 Comments & Activity Log
- Members and Admins can post comments on any task
- Support `@mention` to notify specific team members
- Each comment shows avatar, name, timestamp, and is editable/deletable by the author
- **Activity Log** is auto-generated and append-only:
  - Task created, moved, assigned, due date changed, file attached, etc.
  - Displayed as a timeline below comments

---

### 6.6 File Attachments
- Upload via drag-and-drop or file picker within a task
- Supported types: images (PNG, JPG, GIF, WebP), PDF, DOCX, XLSX, TXT, ZIP
- Maximum file size: **25 MB per file**
- Image files render as inline thumbnails
- Non-image files display as downloadable links with file type icons
- Files stored in cloud object storage (S3 / Supabase)

---

### 6.7 Notifications & Alerts

| Trigger                                | Notification Method     |
|----------------------------------------|-------------------------|
| Assigned to a task                     | In-app + Email          |
| @mentioned in a comment                | In-app + Email          |
| Due date approaching (24 hrs before)   | In-app + Email          |
| Task moved to Done                     | In-app                  |
| New comment on your task               | In-app                  |
| Invited to a project                   | In-app + Email          |

- **In-app notification bell** with unread count badge
- Notification panel with mark-as-read and clear-all
- User can configure email notification preferences in settings

---

## 7. Extended Features

### 7.1 Dashboard & Analytics

A per-project and workspace-level dashboard showing:

- **Task status breakdown** — donut chart (To Do / In Progress / Done)
- **Tasks by priority** — bar chart
- **Tasks due this week** — list view
- **Team workload** — tasks assigned per member
- **Burndown chart** (Scrum projects only)
- **Sprint velocity** (Scrum projects only)

---

### 7.2 Labels & Priority Tags
- Admins can create custom color labels per project (e.g., "Bug", "Feature", "Design")
- Labels are multi-select on each task card
- Priority is a single-select field with fixed values: None / Low / Medium / High / Critical
- Labels and priorities are filterable on the board and in search

---

### 7.3 Search & Filters

**Global Search:**
- Search tasks by title or description across all projects
- Quick-open result with keyboard shortcut (`Cmd/Ctrl + K`)

**Board Filters (per board):**
- Filter by: Assignee, Label, Priority, Due Date range, Status
- Filters are combinable (AND logic)
- Active filters are shown as removable chips above the board
- Filter state is preserved per session

---

## 8. UI / UX Design

### 8.1 Design Language — Liquid Glass
The interface uses a **Liquid Glass** aesthetic:
- Semi-transparent frosted glass panels (`backdrop-filter: blur`)
- Subtle gradients and translucent card backgrounds
- Smooth spring-based animations on drag, modal open/close, and transitions
- Soft shadows with colored glow on interactive elements
- Clean, spacious layout with generous whitespace

### 8.2 Layout
- **Sidebar** — workspace/project navigation, collapsible
- **Top bar** — search, notifications, user avatar, breadcrumb
- **Main content area** — board, backlog, or dashboard
- **Task detail panel** — slides in from the right (drawer) or full modal

### 8.3 Responsiveness
- Fully responsive for desktop and tablet (≥ 768px)
- Mobile (< 768px): read-only board view; full task editing via modal

---

## 9. Non-Functional Requirements

| Category       | Requirement                                                         |
|----------------|---------------------------------------------------------------------|
| Performance    | Board initial load < 2s; drag-and-drop response < 100ms            |
| Scalability    | Support up to 500 concurrent users per workspace                   |
| Security       | HTTPS only; JWT/session tokens; CSRF protection; input sanitization |
| Availability   | 99.5% uptime target                                                 |
| Accessibility  | WCAG 2.1 AA compliant (keyboard nav, ARIA labels, contrast ratios)  |
| SEO            | Auth pages only; boards are behind login                           |

---

## 10. User Stories

### Authentication
- As a new user, I can register with email/password or sign in with Google
- As a returning user, I can reset my password via email
- As a user, I can update my profile picture, name, and notification preferences

### Project & Board
- As an Admin, I can create a project and choose Kanban or Scrum mode
- As an Admin, I can invite team members and assign roles
- As a Member, I can view and interact with all boards I'm assigned to
- As a Viewer, I can read all tasks and comments but cannot make changes

### Tasks
- As a Member, I can create a task with title, description, priority, and due date
- As a Member, I can drag a task card to a different column on the Kanban board
- As a Member, I can assign a task to one or more teammates
- As a Member, I can attach files to a task
- As a Member, I can add comments and @mention teammates
- As any user, I can view the full activity log on a task

### Notifications
- As a Member, I receive an in-app notification when I'm assigned to a task
- As a Member, I receive an email when someone @mentions me in a comment
- As a Member, I can mark notifications as read or clear them all

### Search & Filters
- As any user, I can search tasks by keyword using `Cmd+K`
- As a Member, I can filter the board by assignee, label, and priority simultaneously

---

## 11. Out of Scope (v1.0)

The following features are explicitly excluded from the initial release:

- Mobile native app (iOS / Android)
- Time tracking / time logs
- Third-party integrations (Slack, GitHub, Figma)
- Custom workflow automations (e.g., auto-assign on status change)
- Public / guest-accessible boards
- Billing or subscription management
- Offline mode / PWA

---

## 12. Milestones

| Phase   | Deliverables                                              | Target   |
|---------|-----------------------------------------------------------|----------|
| Phase 1 | Auth (email + Google), workspace, project CRUD, roles     | Week 2   |
| Phase 2 | Kanban board, task CRUD, drag-and-drop, labels, priority  | Week 5   |
| Phase 3 | Scrum board, backlog, sprint management                   | Week 7   |
| Phase 4 | Comments, activity log, file attachments, @mentions       | Week 9   |
| Phase 5 | Notifications (in-app + email)                            | Week 10  |
| Phase 6 | Dashboard & analytics, search & filters                   | Week 12  |
| Phase 7 | Polish — Liquid Glass UI, animations, responsiveness      | Week 13  |
| Phase 8 | Testing, bug fixes, performance optimization, deployment  | Week 14  |

---

## 13. Glossary

| Term        | Definition                                                        |
|-------------|-------------------------------------------------------------------|
| Workspace   | Top-level container grouping multiple projects and members        |
| Project     | A single Kanban or Scrum board with its own tasks and settings    |
| Board       | Visual interface displaying tasks as cards in columns             |
| Sprint      | A fixed time-box (usually 1–2 weeks) for completing selected tasks|
| Backlog     | Ordered list of all tasks not yet assigned to a sprint            |
| WIP Limit   | Maximum number of tasks allowed in a column simultaneously        |
| Label       | A color-coded tag applied to tasks for categorization             |
| Activity Log| An immutable audit trail of all changes made to a task            |
