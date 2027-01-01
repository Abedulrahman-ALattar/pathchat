# UI/UX Design System: Path Chat

## 1. Design Philosophy & Identity
Path Chat is a high-contrast, dark-mode SaaS platform engineered for speed, clarity, and low visual fatigue during long support and flow-building sessions. Unlike generic consumer chat apps, its visual identity separates automation logic, AI intelligence, and human escalation into distinct, scannable color layers.

- **Core Aesthetic:** Clean, technical Dark Obsidian UI.
- **Visual Distinction:** A gold accent on dark surfaces (with a light theme), keeping the waiting color for human handover.
- **Bilingual Parity:** Native support for **English (`LTR`)** and **Arabic (`RTL`)** using identical spacing, balance, and hierarchy rules.

---

## 2. Unified Color Palette & Design Tokens

All components must consume semantic tokens defined in `apps/web/src/styles/tokens.css`. Hardcoded hex values inside components are prohibited. Dark is the default theme.

| Token | Dark | Light | Role |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#0F1218` | `#F4F5F7` | App shell, Flow Builder canvas |
| `--bg-surface` | `#171C25` | `#FFFFFF` | Sidebar, topbar, lists, node cards |
| `--bg-elevated` | `#212835` | `#FFFFFF` | Modals, dropdowns, active panels, message composer |
| `--border-subtle` | `#2E3746` | `#E2E5EA` | Dividers, card borders |
| `--border-input` | `#2E3746` | `#C9CED6` | Input outlines |
| `--text-primary` | `#F2EFE8` | `#161B24` | Headings, active labels, message bodies |
| `--text-secondary` | `#A7B0BF` | `#566072` | Timestamps, metadata, helper labels |
| `--accent-gold` | `#D4AF6A` | `#8A6A24` | Primary CTAs, active tabs, selected nodes, flow edges, focus rings |
| `--accent-gold-ink` | `#17130A` | `#FFFFFF` | Text and icons on gold |
| `--status-waiting` | `#F08A6C` | `#B4432A` | `waiting_human` alerts and the handover node only |
| `--status-bot` | `#7EA6F4` | `#2F5FC4` | Bot state, message nodes |
| `--status-agent` | `#5FC4A0` | `#18794E` | Human agent state, condition nodes |
| `--status-closed` | `#A7B0BF` | `#566072` | Closed conversations |
| `--status-online` | `#10B981` | `#0F7A55` | Connected channels, published flows |
| `--status-error` | `#EF4444` | `#B42318` | Failures, validation issues, destructive actions |
| `--overlay-backdrop` | `rgba(5, 7, 11, 0.72)` | `rgba(15, 18, 24, 0.45)` | Backdrop behind modals |

AI Intent nodes have no color token yet; add one to `tokens.css` when they are built.

---

## 3. Typography & Readability

- **Font (`--font-primary`):** `IBM Plex Sans Arabic` for both Arabic and English, loaded in weights 400, 500 and 600. Fallbacks: `Inter` (if installed), then the system sans-serif.
- **Scale & Hierarchy:**
  - Page Titles: `20px` – `24px`, `font-semibold` (`600`)
  - Section Headers / Card Titles: `15px` – `16px`, `font-medium` (`500`)
  - Body / Chat Messages: `14px`, `font-normal` (`400`), generous `line-height: 1.6`
  - Metadata / Timestamps / Badges: `12px`, `font-medium` (`500`), `--text-secondary`

---

## 4. Core UX Principles (Exceptional User Experience)

### A. Reduce Visual Noise in the Flow Builder
- Avoid coloring entire node cards with bright accents ("Christmas tree" effect).
- Use `--bg-surface` for the node body, and differentiate node types using a thin top border accent or a compact header badge:
  - Trigger nodes and edges -> `--accent-gold`
  - Message nodes -> `--status-bot`
  - Condition nodes -> `--status-agent`
  - Handover action node -> `--status-waiting`
- Keep inspector panels docked cleanly to the side (`end` side) with clear save/publish feedback.

### B. Zero-Friction Handover in the Unified Inbox
- **Single-Glance Triage:** The `owner` or `admin` must spot escalated chats immediately. Because `--status-waiting` is never used for unread badges or warnings, any pill or top banner in that color signals `waiting_human`.
- **Full Transcript Continuity:** When opening an escalated chat, display the complete chronological history (`customer`, `bot`, `human`) with subtle sender differentiation:
  - **Customer messages:** Neutral elevated surface (`--bg-elevated`), aligned to `start`.
  - **Bot messages:** Subtle outline or tiny `Bot` badge in `--status-bot`.
  - **Human (`owner`/`admin`) messages:** Clean elevated surface with clear sender attribution.
- **One-Click State Action:** Place a clear action bar at the top of the thread (`Claim Chat` -> `human`, `Close & Send Survey` -> `closed`).

### C. Native Bilingual Support (EN/AR RTL & LTR)
- Always use **Tailwind logical properties** (`ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`, `text-end`) instead of hardcoded `left` or `right`.
- Mirror directional icons (back arrows, send icons, sidebar chevrons) when `dir="rtl"`.
- Keep the Flow Builder canvas coordinates stable while flipping surrounding navigation, sidebars, and inspector copy smoothly.

### D. Feedback, Empty States & Accessibility
- **Immediate Feedback:** Show subtle inline states for saving flows (`Saving...` -> `Saved`), publishing, and sending messages.
- **Helpful Empty States:** Never leave a blank screen—guide users with a clear next action (e.g., *"No channels connected yet — Connect WhatsApp or Telegram"*).
- **Focus & Contrast:** Ensure all interactive controls show a crisp `--accent-gold` focus ring for keyboard navigation and maintain strong contrast (`--text-primary` on `--bg-canvas` / `--bg-surface`, in both themes).

---

## 5. Layout Structure & Key Screens

| Screen | Layout Pattern | Primary UX Goal |
| :--- | :--- | :--- |
| **App Shell** | Fixed narrow sidebar (`start`) + compact topbar (`workspace switcher`, `EN/AR toggle`, user menu) | Fast navigation with maximum canvas/inbox space |
| **Flow Builder** | Full-bleed canvas (`--bg-canvas`) + floating toolbar + slide-over node inspector (`end`) | Build, connect, and publish flows without losing context |
| **Unified Inbox** | Split-pane view: filterable conversation list (`start`) + full-height transcript & composer (`center/end`) | Triage `waiting_human` chats fast and reply with full history |
| **Channels** | Clean card grid displaying channel type (`WhatsApp`, `Telegram`, future `Instagram`/`TikTok`) and status dot | One-glance connection health and quick credential setup |