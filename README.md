# MLaNDS — Intelligent Multi-Layer Network Defence System

A home / small-office network security console for monitoring connected devices,
reviewing access requests, responding to alerts, and quarantining suspicious
traffic in real time.

## Pages

| Route              | Description                                              |
|---------------------|-----------------------------------------------------------|
| `/login`            | Sign-in screen                                             |
| `/dashboard`         | Live overview — stat cards, risk chart, recent alerts, quick actions, all driven by shared app data |
| `/devices`           | Manage connected devices — search, filter, approve/block/quarantine, add new devices |
| `/access-requests`   | Review pending device access requests with live charts     |
| `/access-control`    | Approve or deny access requests, network activity overview |
| `/activity-log`      | Live history of actions taken across the app, filterable + CSV export |
| `/quarantine`        | Devices currently isolated from the network, with release/extend/block actions |
| `/alerts`            | Security alerts by severity, with resolve/dismiss workflow  |
| `/settings`          | Notification, security, network, and account preferences   |
| `/about`             | System information and connected node status                |

## Shared live data

Devices, Alerts, Quarantine, Activity Log, and the Dashboard all read from one
in-memory store (`lib/store.tsx`, via React Context). Actions in one page show
up everywhere else immediately — approve a device on `/devices` and it's
reflected on `/dashboard`, and a log entry appears on `/activity-log`;
release something from `/quarantine` and its status updates on `/devices` too.

## Sidebar & theme

- Every page's header has a hamburger (☰) button that collapses/expands the
  sidebar, plus a light/dark mode toggle (sun/moon) next to it. Preference is
  persisted via `next-themes`.
- The sidebar itself always stays on a dark navy theme by design; the toggle
  affects the main content area.

## Getting started

```bash
npm install
npm run dev
```

The app runs at `http://localhost:3000`.

### Environment variables

Copy `.env.local` (already present) and fill in your Supabase project credentials
to enable live data on the Access Requests / Access Control pages:

```
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

Without these set, those two pages fall back to empty/zeroed data rather than
erroring. All other pages (Devices, Alerts, Quarantine, Activity Log) run on
local sample data out of the box so the whole app is usable immediately.

## Tech stack

Next.js 13 (App Router) · TypeScript · Tailwind CSS · Supabase · Recharts ·
Radix UI · lucide-react · framer-motion · next-themes

## Known follow-ups

- This project pins **Next.js 13.5.1**, which is past its support window. It
  doesn't use the experimental Server Actions feature that the recent RSC
  CVEs target, but upgrading to a current Next 14/15 release is recommended
  when you have time to test for breaking changes.
