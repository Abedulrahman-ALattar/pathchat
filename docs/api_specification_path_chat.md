# API Specification: Path Chat

> **Base URL:** `/api/v1`  
> **Authentication:** Supabase JWT passed via `Authorization: Bearer <access_token>` (except public webhooks and survey submission endpoints).  
> **Tenant Isolation:** All protected endpoints require `x-workspace-id: <uuid>` header (or workspace route scoping) verified by `requireWorkspace` middleware (`owner` or `admin` roles only).

---

## 1. Health Check

### `GET /health`
Check API server status.
- **Auth:** Public
- **Response (`200 OK`):**
```json
{
  "status": "ok",
  "service": "path-chat-api"
}
```

---

## 2. Workspaces & Members

### `GET /workspaces`
List all workspaces the authenticated user belongs to.
- **Auth:** `requireAuth`
- **Response (`200 OK`):**
```json
[
  {
    "id": "uuid",
    "name": "Acme Support",
    "slug": "acme-support",
    "default_locale": "ar",
    "role": "owner"
  }
]
```

### `POST /workspaces`
Create a new workspace and assign the creator as `owner`.
- **Auth:** `requireAuth`
- **Request Body:**
```json
{
  "name": "Acme Support",
  "default_locale": "ar"
}
```
- **Response (`201 Created`):** Workspace object with `role: "owner"`.

### `GET /workspaces/:workspaceId/members`
List members (`owner`, `admin`) inside the workspace.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Response (`200 OK`):** Array of `{ user_id, email, role, created_at }`.

### `POST /workspaces/:workspaceId/members`
Invite or add an `admin` to the workspace.
- **Auth:** `requireAuth`, `requireWorkspace` (`owner` only)
- **Request Body:**
```json
{
  "email": "admin@example.com",
  "role": "admin"
}
```
- **Response (`201 Created`):** Created membership record.

---

## 3. Channels (WhatsApp, Telegram & Future Social Connectors)

### `GET /channels`
List connected messaging channels for the active workspace.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Response (`200 OK`):**
```json
[
  {
    "id": "uuid",
    "channel_type": "whatsapp",
    "display_name": "Main WhatsApp",
    "external_account_id": "123456789",
    "status": "active"
  }
]
```

### `POST /channels`
Connect a new messaging channel (`whatsapp` or `telegram` in MVP; schema extensible for `instagram` / `tiktok`).
- **Auth:** `requireAuth`, `requireWorkspace` (`owner` or `admin`)
- **Request Body:**
```json
{
  "channel_type": "telegram",
  "display_name": "Support Bot",
  "external_account_id": "bot_98765",
  "credentials": {
    "token": "<bot_token>",
    "webhook_secret": "<secret>"
  }
}
```
- **Response (`201 Created`):** Created channel object (without exposing raw credentials).

### `PATCH /channels/:id`
Update channel display name, status (`active` | `disconnected`), or rotate credentials.
- **Auth:** `requireAuth`, `requireWorkspace`

### `DELETE /channels/:id`
Disconnect and remove a channel from the workspace.
- **Auth:** `requireAuth`, `requireWorkspace` (`owner` only)

---

## 4. Visual Flows

### `GET /flows`
List all flows for the active workspace.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Response (`200 OK`):** Array of flow summaries (`id`, `name`, `is_published`, `updated_at`).

### `GET /flows/:id`
Fetch a single flow including its full `graph_json` (nodes, edges, AI Intent node configs).
- **Auth:** `requireAuth`, `requireWorkspace`

### `POST /flows`
Create a new draft flow.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Request Body:**
```json
{
  "name": "Welcome & Handover Flow",
  "description": "Main routing flow",
  "graph_json": { "nodes": [], "edges": [] }
}
```
- **Response (`201 Created`):** Created flow object.

### `PUT /flows/:id`
Save updates to a flow's metadata or `graph_json`.
- **Auth:** `requireAuth`, `requireWorkspace`

### `PATCH /flows/:id/publish`
Toggle the live status of a flow (`is_published: true | false`).
- **Auth:** `requireAuth`, `requireWorkspace`
- **Request Body:** `{ "is_published": true }`

### `DELETE /flows/:id`
Delete a flow from the workspace.
- **Auth:** `requireAuth`, `requireWorkspace`

---

## 5. Conversations & Direct Handover (Unified Inbox)

### `GET /conversations`
List workspace conversations for the Inbox, sorted by `last_message_at DESC`.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Query Params (optional):**
  - `state`: `bot` | `waiting_human` | `human` | `closed`
  - `channel_id`: UUID
- **Response (`200 OK`):** Array of conversation summaries including `state`, `handover_reason`, `customer_name`, `channel_type`, and `last_message_at`.

### `GET /conversations/:id`
Get conversation metadata plus the **complete chronological transcript** (`customer`, `bot`, and `human` messages under the same `conversation_id`).
- **Auth:** `requireAuth`, `requireWorkspace`
- **Response (`200 OK`):**
```json
{
  "conversation": {
    "id": "uuid",
    "state": "waiting_human",
    "handover_reason": "Customer requested human support",
    "assigned_user_id": null
  },
  "messages": [
    {
      "id": "uuid",
      "sender_type": "customer",
      "content": "Hi, I need help with my order",
      "created_at": "2027-02-01T10:00:00Z"
    },
    {
      "id": "uuid",
      "sender_type": "bot",
      "content": "Let me connect you with the owner.",
      "created_at": "2027-02-01T10:00:02Z"
    }
  ]
}
```

### `POST /conversations/:id/messages`
Send a direct reply from the `owner` or `admin` to the customer. Automatically sets `sender_type: "human"`, dispatches the message through the channel adapter, and appends it to the transcript.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Request Body:**
```json
{
  "content": "Hello! I'm the owner, how can I help you?"
}
```
- **Response (`201 Created`):** Saved message object.

### `PATCH /conversations/:id/state`
Transition a conversation across the state machine (`bot` -> `waiting_human` -> `human` -> `closed`).
- **Auth:** `requireAuth`, `requireWorkspace`
- **Request Body:**
```json
{
  "state": "human",
  "handover_reason": "Claimed by workspace owner"
}
```
- **Validation:** Rejects invalid transitions with `409 Conflict`. When transitioning to `human`, assigns `assigned_user_id` to the current user. When transitioning to `closed`, sets `closed_at` and optionally triggers the end-of-session survey.

---

## 6. Surveys

### `GET /surveys`
List submitted end-of-session surveys for the active workspace.
- **Auth:** `requireAuth`, `requireWorkspace`
- **Response (`200 OK`):** Array of `{ id, conversation_id, rating, feedback_text, submitted_at }`.

### `POST /surveys`
Submit a post-conversation rating and comment (used by customer survey link or channel callback).
- **Auth:** Public (validated via signed token or active closed `conversation_id`)
- **Request Body:**
```json
{
  "conversation_id": "uuid",
  "rating": 5,
  "feedback_text": "Fast and helpful response!"
}
```
- **Response (`201 Created`):** Saved survey object.

---

## 7. Webhooks (Public Ingestion Layer)

### `GET /webhooks/:channelType/:channelId`
Webhook verification endpoint (e.g., WhatsApp Cloud API `hub.challenge` handshake).
- **Auth:** Public (signature/token verified by adapter)

### `POST /webhooks/:channelType/:channelId`
Unified webhook ingestion endpoint routed through `server/src/adapters/`.
- **Supported `:channelType` in MVP:** `whatsapp`, `telegram` (extensible for `instagram`, `tiktok`).
- **Processing Steps:**
  1. Verify channel signature/secret.
  2. Normalize incoming message payload.
  3. Find or create the `conversation_id` under the channel's `workspace_id`.
  4. Persist the incoming message (`sender_type: "customer"`).
  5. If `state === "bot"`, pass to `flowEngine.service.js`; if `state === "waiting_human"` or `"human"`, notify the workspace inbox without overriding with bot replies.
- **Response (`200 OK`):** `{ "received": true }`

---

## 8. Standard Error Response Format

All error responses follow a consistent JSON structure:

```json
{
  "error": {
    "code": "FORBIDDEN_WORKSPACE",
    "message": "You do not have access to this workspace."
  }
}
```

| HTTP Status | Meaning |
| :--- | :--- |
| `400` | Validation error / malformed request |
| `401` | Missing or invalid Supabase JWT |
| `403` | Authenticated, but lacking workspace membership or `owner` role |
| `404` | Resource not found inside the active workspace |
| `409` | Invalid conversation state transition or duplicate record |
| `500` | Internal server error |