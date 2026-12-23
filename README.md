# RouteWise — Coimbatore Public Bus Journey Planner & Operations Console

**RouteWise** is a public transit web application built for **Coimbatore city bus travel**. It helps commuters plan journeys, spot service disruptions before heading to a stop, report problems with trackable reference IDs, and gives transit administrators a clear operational view of problematic routes and open complaints.

The app runs purely in the browser using realistic **sample Coimbatore schedule data** (no live GPS backend required), with passenger and admin actions synced in real time via `localStorage`.

---

## Key Features

### 1. Role-Based Login, Themes & Multilingual UI (`EN | தமிழ் | हिन्दी`)
- **Authentication Screen** (`src/components/auth/LoginPage.tsx`): Sign in with form validation or one-click demo account cards.
- **Light & Dark Themes**: Toggleable on the login page and navigation bar, persisted in `localStorage` with a pre-paint initialization script in `index.html` to avoid theme flash.
- **Full Localization (`en`, `ta`, `hi`)**: Switches navigation, UI copy, status badges, stop/source/destination dropdowns, interactive schematic map stop names, route legends, and Voice Assistant responses between **English**, **Tamil (`தமிழ்`)**, and **Hindi (`हिन्दी`)**.

### 2. Multilingual Voice Assistant (All Account Types)
- Accessible from the header microphone button or the floating **Voice Assistant** drawer (`src/components/common/VoiceAssistant.tsx`, NLU in `src/utils/voiceAssistant.ts`).
- Supports **Web Speech API** microphone recognition + voice synthesis (`en-IN`, `ta-IN`, `hi-IN`), text input, and role-specific prompt chips.
- **Commuter & Bus Pass queries**:
  - Plan trips between stops (displays bus option cards and syncs the Journey Planner & Coimbatore map).
  - Check next departures at a stop, route status, or active delays/cancellations.
  - Track complaints by ID or jump to pre-filled issue reporting.
- **Admin voice queries & live controls**:
  - Ask for an operations summary, urgent complaints, top category, or routes needing attention.
  - **Cancel, delay, divert, or resume buses directly by voice/text** — using either route numbers (e.g., *"Mark route 70 delayed by 15 minutes"*, *"Mark 70 as cancelled"*) or source-to-destination stop names (e.g., *"Cancel the bus from Ukkadam to Airport"*, plus Tamil and Hindi equivalents).

### 3. Commuter Portal
- **Journey Planner** (`src/components/passenger/JourneyPlanner.tsx`): Direct and 1-transfer routing across 27 Coimbatore stops with transfer fare capping, ₹ fare display (`₹0 (Pass)` for bus pass holders), delay-adjusted timings, bay/platform details, bookmarked routes, and an **interactive SVG Coimbatore network map** (`src/components/passenger/SchematicMap.tsx`).
- **Routes & Timetables** (`src/components/passenger/RouteExplorer.tsx`): Search corridors by stop or route code in the active language, filter by service status or saved routes, and inspect stop-by-stop departure times.
- **Report Service Issues** (`src/components/passenger/ReportIssueForm.tsx`): 7 structured complaint categories, route-filtered boarding stop selector, severity tags, optional attachment/contact details, and instant **Tracking ID** generation (`RW-2026-XXXX`).
- **Track Complaint Progress** (`src/components/passenger/TrackComplaint.tsx`): Lookup by Tracking ID, 4-stage visual progress bar (`Submitted → Under Review → In Progress → Resolved`), SLA target badge, official authority notes, and passenger follow-up messages.

### 4. Transit Authority Admin Console (`src/components/admin/AdminDashboard.tsx`)
- **Operations Overview**: KPI cards (average on-time reliability, active disruptions, open/urgent complaints, resolution rate), interactive **Recharts** visualizations, and ranked **Top Routes Needing Attention**.
- **Route Status Management**: Update any route's status (`On Time`, `Delayed`, `Cancelled`, `Diverted`), delay minutes, affected trips, and advisory message — propagated immediately to the Commuter Portal.
- **Complaint Triage Queue**: Filter complaints by search text, status, route, or severity; update status/priority/team assignment; publish official responses to commuter timelines; export CSV reports; or reset sample demo data.

---

## Demo Accounts

| Account Type | Email | Password | Highlights |
| :--- | :--- | :--- | :--- |
| **Test Commuter** | `commuter@routewise.in` | `pass123` | Standard ₹ fares, journey planning, complaint reporting & tracking |
| **Bus Pass Account** | `pass@routewise.in` | `pass2026` | Active pass `CBE-PASS-2026-4812` (valid `31 Jan 2027`), shows `₹0 (Pass)` |
| **Transit Admin** | `admin@routewise.in` | `admin123` | Unlocks Admin Operations Console, CSV export, and voice status controls |

---

## Sample Coimbatore Network Data

Includes **27 interconnected Coimbatore stops** (Gandhipuram, Coimbatore Jn, Ukkadam, Singanallur, Marudhamalai, R.S. Puram, Peelamedu, Saravanampatti IT Park, Coimbatore Airport, Thudiyalur, Kovaipudur, Podanur Jn, etc.), **14 seeded complaints**, and **8 bus corridors**:

| Route | Corridor | Standard Fare | Initial Demo Status |
| :---: | :--- | :---: | :--- |
| **1A** | Marudhamalai – Ondipudur | ₹22 | On Time |
| **70** | Gandhipuram – Podanur | ₹15 | Delayed (+12m) |
| **S1** | Thudiyalur – Airport IT | ₹25 | Cancelled |
| **11** | Avinashi Rd Airport Flyer | ₹30 | On Time |
| **45B** | Ukkadam – Saravanampatti | ₹20 | On Time |
| **33D** | Kovaipudur – Goundampalayam | ₹18 | Diverted (+6m) |
| **19C** | Singanallur – Thudiyalur | ₹22 | On Time |
| **90A** | Ukkadam – Airport (Trichy Rd) | ₹20 | Delayed (+8m) |

---

## Tech Stack

- **Frontend**: React 19, TypeScript 5.8, Vite 7
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons & Charts**: `lucide-react`, `recharts`
- **State & Storage**: Browser `localStorage` (`routewise_*` keys) + native Web Speech API (`SpeechRecognition` / `speechSynthesis`)

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### Install & Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

> **Windows PowerShell note:** If execution policy blocks `npm.ps1`, run commands with `npm.cmd` (for example, `npm.cmd install` and `npm.cmd run dev`).

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── components/
    │   ├── admin/
    │   │   └── AdminDashboard.tsx
    │   ├── auth/
    │   │   └── LoginPage.tsx
    │   ├── common/
    │   │   ├── Navbar.tsx
    │   │   ├── StatusBadge.tsx
    │   │   └── VoiceAssistant.tsx
    │   └── passenger/
    │       ├── JourneyPlanner.tsx
    │       ├── ReportIssueForm.tsx
    │       ├── RouteExplorer.tsx
    │       ├── SchematicMap.tsx
    │       ├── ServiceAlertsStrip.tsx
    │       └── TrackComplaint.tsx
    ├── data/
    │   ├── accounts.ts
    │   ├── networkData.ts
    │   └── seedComplaints.ts
    ├── i18n/
    │   ├── networkLabels.ts
    │   ├── translations.ts
    │   └── voiceStrings.ts
    ├── types/
    │   └── transit.ts
    └── utils/
        ├── journeyPlanner.ts
        ├── storage.ts
        └── voiceAssistant.ts
```
