# 🌊 Flowlo

### **Experience the Flow of Productivity**
Flowlo is a next-generation, high-fidelity project management platform inspired by the fluidity of modern tools like Linear and Jira. Designed with a **Local-First** philosophy, it provides a lightning-fast, glass-morphic interface for teams who value speed, aesthetics, and deep work.

![Version](https://img.shields.io/badge/version-0.1.0-blue?style=for-the-badge&logo=nextdotjs)
![Tech Stack](https://img.shields.io/badge/stack-Next.js%2016%20|%20Prisma%20|%20SQLite-emerald?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-purple?style=for-the-badge)

---

## ✨ Key Features

### 🗺️ Visual Roadmap (Timeline V2)
A premium Gantt-style view that automatically aligns with the current date.
- **Auto-Scroll to Today**: Never lose your place in the project schedule.
- **Epic Grouping**: Organize tasks by higher-level objectives.
- **Weekend Shading**: Visual distinction between workdays and weekends.
- **Status-Aware Bars**: Real-time visual feedback for task progress (In Progress pulses, Done is emerald).

### 📋 Interactive Kanban Board
A robust, drag-and-drop powered task board with instant persistence.
- **State Synchronization**: Zero "UI snap-back" during re-renders.
- **Task Actions**: Quickly edit, duplicate, or delete tasks via an integrated portal menu.
- **WIP Management**: Clearly defined columns for To Do, In Progress, and Done.

### 📦 Backlog & Sprint Planning
Strategic planning tools for agile teams.
- **Backlog View**: Manage your long-term task list and prioritize work.
- **Epic Management**: Tracking large-scale features across multiple tasks.
- **Sprint Organization**: Group tasks into focused delivery cycles.

### 🔍 Unified Search & Notifications
- **Global Search**: Instantly find tasks, projects, or workspaces across the platform.
- **Notification Center**: Stay updated on assignments and status changes.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16 (Turbopack)](https://nextjs.org/)
- **Database**: [SQLite](https://sqlite.org/) via [Prisma 7.6](https://www.prisma.io/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/) (Custom Glassmorphism System)
- **Drag & Drop**: [@dnd-kit](https://dndkit.com/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) (Credentials Provider)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js 20+
- npm or yarn

### 2. Installation
```bash
git clone https://github.com/Narabadee/Flowlo.git
cd Flowlo
npm install
```

### 3. Database Setup
Flowlo uses a local SQLite database for zero-latency development.
```bash
npx prisma generate
npx prisma migrate dev --name init
npm run seed  # (Optional) Seed with demo data
```

### 4. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to see the magic.

---

## 🔐 Authentication (Local Development)

During development, you can use the **Admin Bypass** to quickly access the dashboard:

- **Email**: `admin@flowlo.com`
- **Password**: `password`

Alternatively, you can create a new account via the sign-up flow.

---

## 🏗️ Architecture

Flowlo follows a standard Next.js App Router structure:
- `/src/app`: Routes and Layouts
- `/src/components`: UI components (Board, Timeline, Scrums, etc.)
- `/src/lib`: Shared utilities (Prisma client, Auth config)
- `/src/types`: TypeScript definitions for the domain models

---

## 📝 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
*Created with ❤️ by the Flowlo Team.*
