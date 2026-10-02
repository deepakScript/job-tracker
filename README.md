# 🎯 Job Application Tracker System

A complete, production-ready full-stack job application tracking platform consisting of a **Next.js 16 Web Dashboard & API backend** and a companion **Manifest V3 Chrome Extension**.

---

## 🏗️ Architecture Overview

```text
job-tracker/
├── job-application-tracker/     # Next.js 16 Full-Stack Web App & Backend API
│   ├── src/
│   │   ├── actions/             # Next.js Server Actions ("use server")
│   │   ├── app/                 # Next.js App Router (Pages, Layouts, API Routes)
│   │   ├── components/          # Domain-driven UI components
│   │   │   ├── auth/            # Authentication UI (Sign out, auth buttons)
│   │   │   ├── board/           # Kanban board, columns, application cards & modals
│   │   │   ├── common/          # Shared components (ThemeToggle, etc.)
│   │   │   ├── layout/          # Global layout chrome (Navbar, Footer)
│   │   │   ├── marketing/       # Landing page sections (Hero, Features, Pricing)
│   │   │   ├── providers/       # Context providers (ThemeProvider)
│   │   │   └── ui/              # Reusable atomic UI primitives (Shadcn/Radix UI)
│   │   ├── hooks/               # Custom React hooks (useBoards, etc.)
│   │   ├── lib/                 # Core utilities, database singleton, auth & email
│   │   ├── models/              # Mongoose data models & schemas
│   │   ├── stores/              # Zustand global client state management
│   │   ├── types/               # Centralized TypeScript interfaces and DTOs
│   │   ├── validations/         # Zod input validation schemas
│   │   └── proxy.ts             # Next.js 16 network boundary & route protection
│   └── scripts/                 # Standalone maintenance, seed & worker test scripts
│
└── JobTracker/                  # Manifest V3 Chrome Extension
    ├── icons/                   # Extension icons (16, 48, 128)
    ├── manifest.json            # MV3 extension configuration
    └── src/
        ├── background/          # Background service worker
        ├── content/             # In-page detector & content scripts
        ├── popup/               # Extension popup UI (HTML/CSS/JS)
        └── utils/               # Storage, extractor & URL utilities
```

---

## ⚡ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Web** | Next.js 16 (App Router), React 19, Tailwind CSS 4, Radix UI, Lucide Icons |
| **State & Drag-and-Drop** | Zustand 5, @dnd-kit/core, @dnd-kit/sortable |
| **Backend & Database** | Next.js Route Handlers & Server Actions, MongoDB 7, Mongoose 9 |
| **Authentication** | Better Auth 1.4 with MongoDB Adapter & Session Cookies |
| **Background Processing**| Upstash QStash, Resend Email API, Interview Reminders Worker |
| **Browser Extension** | Chrome Manifest V3, Content Script Job Extractor, Service Worker |

---

## 🚀 Getting Started

### 1. Web Application (`job-application-tracker`)

```bash
cd job-application-tracker
npm install
```

Configure your environment variables in `.env.local`:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net
BETTER_AUTH_SECRET=your_auth_secret
BETTER_AUTH_URL=http://localhost:3000
RESEND_API_KEY=re_...
QSTASH_TOKEN=...
QSTASH_CURRENT_SIGNING_KEY=...
QSTASH_NEXT_SIGNING_KEY=...
```

Run the development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 2. Chrome Extension (`JobTracker`)

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Toggle **Developer mode** on (top-right corner).
3. Click **Load unpacked** and select the `JobTracker` directory.
4. When browsing any job posting (e.g. LinkedIn, Indeed), click the Job Tracker icon to auto-detect and sync the job directly into your Kanban board!

---

## 📦 Key Production Patterns Implemented

- **`src/` Directory Architecture**: Complete isolation of source code from configuration and scripts.
- **Domain-Driven Component Grouping**: Elimination of flat component dumping ground in favor of cohesive directories (`marketing`, `board`, `auth`, `layout`, `providers`, `ui`).
- **Standardized Kebab-Case Naming**: All filenames follow consistent kebab-case (`hero-section.tsx`, `use-board-store.ts`, etc.).
- **Clean Separation of Concerns**:
  - `actions/`: Encapsulated server-side mutations.
  - `types/`: Single source of truth for TypeScript types.
  - `stores/`: Client-side state managed through Zustand.
  - `validations/`: Centralized Zod schemas for input validation.
  - `lib/`: Infrastructure and external service clients.
- **Client/Server Isolation**: Removed server-only Better Auth imports from client components.
- **Next.js 16 Route Protection**: Efficient request routing via `src/proxy.ts` with route matchers.
