# Database Design: Path Chat

> **Database Engine:** PostgreSQL (via **Supabase**, with `auth.users` managed by Supabase Auth).  
> **Multi-Tenancy Rule:** Every workspace is strictly isolated via `workspace_id` on all tenant-scoped tables.  
> **Note:** No SQL migration code is included in this design document.

---

## 1. `workspaces`
Stores each business/tenant account in Path Chat.

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique workspace identifier |
| `name` | `VARCHAR(120)` | `NOT NULL` | Business or workspace name |
| `slug` | `VARCHAR(140)` | `UNIQUE`, `NOT NULL` | URL-safe workspace identifier |
| `default_locale` | `VARCHAR(5)` | `NOT NULL`, Default `'ar'` | Default UI language (`'ar'` \| `'en'`) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Last update timestamp |

- **Relationships:**
  - `1:N` with `workspace_members`
  - `1:N` with `channels`
  - `1:N` with `flows`
  - `1:N` with `conversations`
  - `1:N` with `surveys`

---

## 2. `workspace_members`
Maps authenticated Supabase users to workspaces with MVP roles (`owner` and `admin` only).

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique membership record ID |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace |
| `user_id` | `UUID` | **FK** -> `auth.users.id`, `NOT NULL` | Authenticated Supabase user |
| `role` | `VARCHAR(20)` | `NOT NULL`, Check (`'owner'`, `'admin'`) | Access role (MVP: no `agent` role) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Timestamp when user joined |

- **Unique Constraint:** `(workspace_id, user_id)`
- **Relationships:**
  - `N:1` with `workspaces`
  - `N:1` with `auth.users` (Supabase Auth)

---

## 3. `channels`
Stores connected messaging platforms per workspace. Extensible for future `instagram` and `tiktok` integrations.

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique channel identifier |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace |
| `channel_type` | `VARCHAR(30)` | `NOT NULL`, Check (`'whatsapp'`, `'telegram'`, `'instagram'`, `'tiktok'`) | Messaging platform (`whatsapp` & `telegram` in MVP) |
| `display_name` | `VARCHAR(120)` | `NOT NULL` | Friendly label shown in dashboard |
| `external_account_id` | `VARCHAR(255)` | `NOT NULL` | Platform phone ID / bot ID / page ID |
| `credentials_encrypted` | `JSONB` | `NOT NULL` | Encrypted API tokens & webhook secret |
| `status` | `VARCHAR(20)` | `NOT NULL`, Default `'active'` | `'active'` \| `'disconnected'` \| `'error'` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Connection creation time |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Last update time |

- **Unique Constraint:** `(channel_type, external_account_id)`
- **Relationships:**
  - `N:1` with `workspaces`
  - `1:N` with `conversations`

---

## 4. `flows`
Stores visual chatbot flow graphs created in the Flow Builder as structured JSON.

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique flow identifier |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace |
| `name` | `VARCHAR(150)` | `NOT NULL` | Flow name |
| `description` | `TEXT` | `NULL` | Optional notes about the flow |
| `graph_json` | `JSONB` | `NOT NULL` | Nodes, edges, and `AI Intent` configurations |
| `is_published` | `BOOLEAN` | `NOT NULL`, Default `false` | Whether the flow is live |
| `created_by` | `UUID` | **FK** -> `auth.users.id`, `NULL` | User who created the flow |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Last edit timestamp |

- **Relationships:**
  - `N:1` with `workspaces`
  - `N:1` with `auth.users` (`created_by`)
  - `1:N` with `conversations` (`active_flow_id`)

---

## 5. `conversations`
Represents a single unified thread per customer per channel, preserving continuity across bot automation and direct `owner`/`admin` handover.

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique conversation thread ID |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace (tenant isolation) |
| `channel_id` | `UUID` | **FK** -> `channels.id`, `NOT NULL` | Channel where conversation occurs |
| `active_flow_id` | `UUID` | **FK** -> `flows.id`, `NULL` | Currently running flow (if any) |
| `current_node_id` | `VARCHAR(120)` | `NULL` | Last executed node ID in `graph_json` |
| `external_customer_id` | `VARCHAR(255)` | `NOT NULL` | Customer's WhatsApp/Telegram ID |
| `customer_name` | `VARCHAR(150)` | `NULL` | Customer display name if provided |
| `state` | `VARCHAR(20)` | `NOT NULL`, Default `'bot'` | `'bot'` \| `'waiting_human'` \| `'human'` \| `'closed'` |
| `handover_reason` | `VARCHAR(255)` | `NULL` | Why chat escalated to `waiting_human` |
| `assigned_user_id` | `UUID` | **FK** -> `auth.users.id`, `NULL` | `owner` or `admin` handling the chat |
| `last_message_at` | `TIMESTAMPTZ` | `NULL` | Timestamp of most recent message (for Inbox sorting) |
| `closed_at` | `TIMESTAMPTZ` | `NULL` | When conversation reached `'closed'` |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Thread creation timestamp |
| `updated_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Last update timestamp |

- **Relationships:**
  - `N:1` with `workspaces`
  - `N:1` with `channels`
  - `N:1` with `flows` (`active_flow_id`)
  - `N:1` with `auth.users` (`assigned_user_id`)
  - `1:N` with `messages`
  - `1:1` (optional) with `surveys`

---

## 6. `messages`
Stores the complete chronological conversation transcript under a single `conversation_id` (customer + bot + human replies).

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique message identifier |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace (fast tenant filtering) |
| `conversation_id` | `UUID` | **FK** -> `conversations.id`, `NOT NULL` | Parent conversation thread |
| `sender_type` | `VARCHAR(20)` | `NOT NULL`, Check (`'customer'`, `'bot'`, `'human'`) | Who sent the message |
| `sender_user_id` | `UUID` | **FK** -> `auth.users.id`, `NULL` | Populated only when `sender_type = 'human'` |
| `content` | `TEXT` | `NOT NULL` | Message text body |
| `metadata` | `JSONB` | `NULL` | Optional platform payload, AI intent score, or node ID |
| `external_message_id` | `VARCHAR(255)` | `NULL` | Channel message ID (for deduplication) |
| `created_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Exact chronological timestamp |

- **Relationships:**
  - `N:1` with `workspaces`
  - `N:1` with `conversations`
  - `N:1` with `auth.users` (`sender_user_id`)

---

## 7. `surveys`
Stores end-of-session customer feedback and ratings tied to a closed conversation.

| Column | Data Type | Constraints / Key | Description |
| :--- | :--- | :--- | :--- |
| `id` | `UUID` | **PK**, Default `gen_random_uuid()` | Unique survey identifier |
| `workspace_id` | `UUID` | **FK** -> `workspaces.id`, `NOT NULL` | Owning workspace |
| `conversation_id` | `UUID` | **FK** -> `conversations.id`, `UNIQUE`, `NOT NULL` | Linked conversation (one survey per session) |
| `rating` | `SMALLINT` | `NOT NULL`, Check (`1 <= rating <= 5`) | Customer rating score |
| `feedback_text` | `TEXT` | `NULL` | Optional customer comment |
| `submitted_at` | `TIMESTAMPTZ` | `NOT NULL`, Default `now()` | Submission timestamp |

- **Relationships:**
  - `N:1` with `workspaces`
  - `1:1` with `conversations`

---

## 8. Relationship Summary (ERD Overview)

```text
auth.users (Supabase)
   ├── 1:N ──> workspace_members <── N:1 ── workspaces
   ├── 1:N ──> flows.created_by             ├── 1:N ──> channels
   ├── 1:N ──> conversations.assigned_user  ├── 1:N ──> flows
   └── 1:N ──> messages.sender_user         ├── 1:N ──> conversations ── 1:N ──> messages
                                            └── 1:N ──> surveys (1:1 with conversations)
```

---

## 9. Tenant Isolation & Key Design Rules
- **Workspace Scoping:** Every tenant table (`workspace_members`, `channels`, `flows`, `conversations`, `messages`, `surveys`) includes `workspace_id` so Row-Level Security (RLS) policies and Express API middleware strictly isolate each business.
- **Full Handover History:** Because `messages` stores `customer`, `bot`, and `human` messages under the same `conversation_id`, switching a thread from `bot` -> `waiting_human` -> `human` preserves 100% of the conversation log automatically.
- **Future Social Expansion:** Adding `instagram` or `tiktok` only requires a new backend adapter module—no table redesign is needed.