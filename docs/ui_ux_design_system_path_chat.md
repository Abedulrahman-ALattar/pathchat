# UI/UX Design System: Path Chat

## 1. Design Philosophy & Identity
Path Chat is a high-contrast, dark-mode SaaS platform engineered for speed, clarity, and low visual fatigue during long support and flow-building sessions. Unlike generic consumer chat apps, its visual identity separates automation logic, AI intelligence, and human escalation into distinct, scannable color layers.

- **Core Aesthetic:** Clean, technical Dark Obsidian UI.
- **Visual Distinction:** Built specifically to stand apart from warm-toned portfolios using cool cyan and subtle purple accents, reserving warm amber exclusively for human intervention alerts.
- **Bilingual Parity:** Native support for **English (`LTR`)** and **Arabic (`RTL`)** using identical spacing, balance, and hierarchy rules.

---

## 2. Unified Color Palette & Design Tokens

All components must consume semantic tokens defined in `client/src/styles/tokens.css`. Hardcoded hex values inside components are prohibited.

| Token | Hex / Value | Role & Strict Usage Rules |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0D12` | Main app shell, Flow Builder canvas background |
| `--bg-surface` | `#121620` | Sidebar, Topbar, Inbox conversation list, node cards |
| `--bg-elevated` | `#161B26` | Modals, dropdowns, active panels, message composer |
| `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Hairline dividers, card borders, input outlines |
| `--text-primary` | `#F1F5F9` | Headings, active labels, message bodies (high contrast) |
| `--text-secondary` | `#94A3B8` | Timestamps, metadata, helper labels, inactive icons |
| `--accent-primary` | `#06B6D4` | **Technical Cyan:** Primary CTAs, active tabs, selected nodes, standard flow edges, focus rings |
| `--accent-soft` | `rgba(6, 182, 212, 0.15)` | Soft tint for active badges, hover states, and selected list rows |
| `--accent-ai` | `#8B5CF6` | **AI Purple:** Reserved strictly for `AI Intent Nodes`, AI badges, and intent-routing indicators |
| `--accent-ai-soft` | `rgba(139, 92, 246, 0.15)` | Soft background for AI node headers and intent tags |
| `--status-handover` | `#F59E0B` | **Amber:** Reserved **exclusively** for `waiting_human` direct handover alerts to the `owner` / `admin` |
| `--status-online` | `#10B981` | Emerald green strictly for connected channel/webhook status dots (`active`) |
| `--status-error` | `#EF4444` | Muted red for disconnected channels, failed sends, or destructive actions |

---

## 3. Typography & Readability

- **English Font:** `Inter` (clean geometric sans-serif for technical SaaS dashboards).
- **Arabic Font:** `Cairo` or `IBM Plex Sans Arabic` (high legibility for Arabic diacritics and small metadata on dark backgrounds).
- **Scale & Hierarchy:**
  - Page Titles: `20px` – `24px`, `font-semibold` (`600`)
  - Section Headers / Card Titles: `15px` – `16px`, `font-medium` (`500`)
  - Body / Chat Messages: `14px`, `font-normal` (`400`), generous `line-height: 1.6`
  - Metadata / Timestamps / Badges: `12px`, `font-medium` (`500`), `--text-secondary`

---

## 4. Core UX Principles (Exceptional User Experience)

### A. Reduce Visual Noise in the Flow Builder
- Avoid coloring entire node cards with bright accents ("Christmas tree" effect).
- Use `--bg-surface` (`#121620`) for the node body, and differentiate node types using a thin top border accent or a compact header badge:
  - Standard nodes & edges -> **Technical Cyan (`#06B6D4`)**
  - `AI Intent Nodes` -> **AI Purple (`#8B5CF6`)**
  - Direct Handover action node -> **Amber (`#F59E0B`)**
- Keep inspector panels docked cleanly to the side (`end` side) with clear save/publish feedback.

### B. Zero-Friction Handover in the Unified Inbox
- **Single-Glance Triage:** The `owner` or `admin` must spot escalated chats immediately. Because **Amber (`#F59E0B`)** is never used for regular unread badges, any amber pill or top banner instantly signals `waiting_human`.
- **Full Transcript Continuity:** When opening an escalated chat, display the complete chronological history (`customer`, `bot`, `human`) with subtle sender differentiation:
  - **Customer messages:** Neutral elevated surface (`#161B26`), aligned to `start`.
  - **Bot messages:** Subtle cyan-tinted outline or tiny `Bot` badge (`#06B6D4`).
  - **Human (`owner`/`admin`) messages:** Clean elevated surface with clear sender attribution.
- **One-Click State Action:** Place a clear action bar at the top of the thread (`Claim Chat` -> `human`, `Close & Send Survey` -> `closed`).

### C. Native Bilingual Support (EN/AR RTL & LTR)
- Always use **Tailwind logical properties** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) instead of hardcoded `left` or `right`.
- Mirror directional icons (back arrows, send icons, sidebar chevrons) when `dir="rtl"`.
- Keep the Flow Builder canvas coordinates stable while flipping surrounding navigation, sidebars, and inspector copy smoothly.

### D. Feedback, Empty States & Accessibility
- **Immediate Feedback:** Show subtle inline states for saving flows (`Saving...` -> `Saved`), publishing, and sending messages.
- **Helpful Empty States:** Never leave a blank screen—guide users with a clear next action (e.g., *"No channels connected yet — Connect WhatsApp or Telegram"*).
- **Focus & Contrast:** Ensure all interactive controls show a crisp `#06B6D4` focus ring for keyboard navigation and maintain strong contrast (`#F1F5F9` on `#0B0D12` / `#121620`).

---

## 5. Layout Structure & Key Screens

| Screen | Layout Pattern | Primary UX Goal |
| :--- | :--- | :--- |
| **App Shell** | Fixed narrow sidebar (`start`) + compact topbar (`workspace switcher`, `EN/AR toggle`, user menu) | Fast navigation with maximum canvas/inbox space |
| **Flow Builder** | Full-bleed dark canvas (`#0B0D12`) + floating toolbar + slide-over node inspector (`end`) | Build, connect, and publish flows without losing context |
| **Unified Inbox** | Split-pane view: filterable conversation list (`start`) + full-height transcript & composer (`center/end`) | Triage `waiting_human` chats fast and reply with full history |
| **Channels** | Clean card grid displaying channel type (`WhatsApp`, `Telegram`, future `Instagram`/`TikTok`) and status dot | One-glance connection health and quick credential setup |