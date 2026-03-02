# poli-mcp

A Model Context Protocol (MCP) server for the [Poli Digital](https://poli.digital) API, built with TypeScript and Domain-Driven Design principles.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Server](#running-the-server)
- [MCP Client Configuration](#mcp-client-configuration)
- [Complete Tool Reference](#complete-tool-reference)
  - [Auth](#auth)
  - [Organizations](#organizations)
  - [Accounts](#accounts)
  - [Account Channels](#account-channels)
  - [Applications](#applications)
  - [Application Tokens](#application-tokens)
  - [Application Webhooks](#application-webhooks)
  - [Users](#users)
  - [Contacts](#contacts)
  - [Contact Messages](#contact-messages)
  - [Contact Attendances](#contact-attendances)
  - [Chats](#chats)
  - [Campaigns](#campaigns)
  - [Tags](#tags)
  - [Attendances](#attendances)
  - [Teams](#teams)
  - [Messages](#messages)
  - [Templates](#templates)
  - [Roles and Permissions](#roles-and-permissions)
  - [Uploads](#uploads)
- [Query Parameters and Filters](#query-parameters-and-filters)
- [Error Handling](#error-handling)

---

## Overview

This MCP server exposes the full Poli Digital API as structured tools that can be used by any MCP-compatible AI client (Claude, etc.). It covers all API domains including contacts, chats, campaigns, templates, teams, and more.

**Key features:**
- Full coverage of all Poli Digital API endpoints
- Bearer token authentication via environment variable
- Default account UUID via environment variable (no need to pass it every call)
- Structured error responses - tools never throw unhandled exceptions
- Temporal filter support for list endpoints (`lt(value)`, `gt(value)`, `between(v1,v2)`, `in(v1,v2)`)
- Pagination, search, and ordering on all list tools

---

## Architecture

The project follows Domain-Driven Design (DDD) with a Hexagonal Architecture:

```
src/
├── domain/          # Domain models and interfaces (pure business logic)
├── application/     # Use cases and DTOs (currently merged into repositories for this API)
├── infrastructure/  # Concrete implementations
│   ├── config/      # Environment configuration loading
│   ├── http/        # HttpClient - single HTTP adapter for all API calls
│   └── repositories/ # One repository per domain (Auth, Contacts, Chats, etc.)
├── mcp/
│   ├── tools/       # One tools file per domain - all MCP tool registrations
│   └── server.ts    # Server bootstrap with dependency injection
├── shared/
│   ├── errors/      # Base error classes
│   ├── types/       # Shared TypeScript types
│   ├── utils/       # Pure utilities (query building, MCP responses)
│   └── validation/  # Shared Zod schemas
└── index.ts         # Entry point
```

**Technology choices:**
- **Bun** - Runtime and package manager
- **TypeScript 5** - Strict mode, no `any`
- **neverthrow** - Result pattern for explicit error handling
- **Zod** - Runtime validation for all tool inputs
- **@modelcontextprotocol/sdk** - Official MCP SDK

---

## Prerequisites

- [Bun](https://bun.sh) >= 1.0
- A Poli Digital account with API access
- Your Poli Digital API bearer token

---

## Installation

```bash
cd poli-mcp
bun install
```

---

## Configuration

Copy the example environment file and fill in your values:

```bash
cp .env.example .env
```

Edit `.env`:

```env
# Required - your Poli Digital API bearer token
POLI_API_TOKEN=your_bearer_token_here

# Required - default account UUID (used when account_uuid is not passed to tools)
POLI_ACCOUNT_UUID=your_account_uuid_here

# Optional - override the API base URL (e.g., for staging)
# POLI_BASE_URL=https://foundation-api.poli.digital/v3
```

### Finding your Account UUID

1. Log in to the Poli Digital dashboard
2. Find the UUID in the URL, or
3. Use the `auth_get_me` tool after authenticating, or
4. Use the `accounts_list` tool

---

## Running the Server

**Development (with auto-reload):**
```bash
bun run dev
```

**Production:**
```bash
bun run start
```

**Build to dist:**
```bash
bun run build
```

---

## MCP Client Configuration

### Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "poli-mcp": {
      "command": "bun",
      "args": ["run", "/path/to/poli-mcp/src/index.ts"],
      "env": {
        "POLI_API_TOKEN": "your_bearer_token_here",
        "POLI_ACCOUNT_UUID": "your_account_uuid_here"
      }
    }
  }
}
```

Or using the built output:

```json
{
  "mcpServers": {
    "poli-mcp": {
      "command": "node",
      "args": ["/path/to/poli-mcp/dist/index.js"],
      "env": {
        "POLI_API_TOKEN": "your_bearer_token_here",
        "POLI_ACCOUNT_UUID": "your_account_uuid_here"
      }
    }
  }
}
```

---

## Complete Tool Reference

All tools return JSON responses. On error, the response includes an `error` object with `code` and `message` fields.

### Common Parameters

Most list tools accept:
| Parameter | Type | Description |
|-----------|------|-------------|
| `page` | number | Page number (starts at 1) |
| `per_page` | number | Items per page (max 100, default 15) |
| `search` | string | Full-text search query |
| `order` | string | Sort field, prefix with `-` for descending (e.g., `-created_at`) |
| `include` | string | Comma-separated extra fields (e.g., `"channel,tags"`) |
| `account_uuid` | UUID | Override default account (uses `POLI_ACCOUNT_UUID` if omitted) |

---

### Auth

#### `auth_login`
Authenticate with email and password.
| Parameter | Required | Description |
|-----------|----------|-------------|
| `email` | Yes | User email |
| `password` | Yes | User password |

#### `auth_get_me`
Get the currently authenticated user's profile.

#### `auth_logout`
Log out and invalidate the session.

---

### Organizations

#### `organizations_list`
List all organizations. Accepts common list parameters.

#### `organizations_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Organization UUID |
| `include` | No | Extra fields |

#### `organizations_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `attributes.name` | Yes | Organization name |
| `attributes.phone` | No | Phone number |
| `attributes.email` | No | Email |
| `attributes.doc` | No | Document number (CNPJ/CPF) |
| `attributes.segment` | No | Business segment |
| `attributes.picture` | No | Logo URL |
| `addresses` | No | Array of address objects |

#### `organizations_update`
Same as create but all fields optional. Requires `uuid`.

#### `organizations_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Organization UUID |

#### `organizations_change_subscription`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Organization UUID |
| `plan` | No | Plan name or ID |
| `status` | No | Subscription status |

---

### Accounts

#### `accounts_list`
List all accounts from the current user.

#### `accounts_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Account UUID |
| `include` | No | Extra fields |

#### `accounts_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `name` | Yes | Account name |
| `email` | No | Account email |
| `phone` | No | Phone number |

#### `accounts_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Account UUID |
| `name` | No | Account name |

#### `accounts_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Account UUID |

#### `accounts_change_subscription`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Account UUID |
| `plan` | No | Plan name or ID |
| `status` | No | Subscription status |

---

### Account Channels

#### `account_channels_list`
List channels for an account.

#### `account_channels_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `include` | No | Extra fields |

#### `account_channels_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | No | Channel name |
| `type` | No | Channel type |

#### `account_channels_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |

#### `account_channels_config`
Update channel configuration.
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `config` | No | Key-value config object |

#### `account_channels_status`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `status` | Yes | New status |

#### `account_channels_integrator`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `integrator` | No | Integrator name/ID |

#### `account_channels_external_connection`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `connection_id` | No | External connection ID |

#### `account_channels_display_on_webchat`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |
| `display` | Yes | Boolean flag |

#### `account_channels_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Channel UUID |

---

### Applications

#### `applications_list`
List applications for an account.

#### `applications_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |
| `include` | No | Extra fields |

#### `applications_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Application name |
| `description` | No | Description |

#### `applications_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |
| `name` | No | Application name |

#### `applications_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |

#### `applications_change_publication`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |
| `published` | No | Boolean visibility |

#### `applications_change_status`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |
| `status` | Yes | New status |

#### `applications_subscribe` / `applications_unsubscribe`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Application UUID |
| `account_uuid` | No | Account to subscribe |

---

### Application Tokens

#### `applications_tokens_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `app_uuid` | Yes | Application UUID |
| + common list params | | |

#### `applications_tokens_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Token UUID |

#### `applications_tokens_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `app_uuid` | Yes | Application UUID |
| `name` | No | Token label |
| `expires_at` | No | ISO 8601 expiry |

#### `applications_tokens_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Token UUID |
| `name` | No | Token label |

#### `applications_tokens_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Token UUID |

#### `applications_tokens_delete_all`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `app_uuid` | Yes | Application UUID |
| `confirmation` | Yes | Confirmation string required by API |

---

### Application Webhooks

#### `applications_webhooks_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `app_uuid` | Yes | Application UUID |

#### `applications_webhooks_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Webhook UUID |

#### `applications_webhooks_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `app_uuid` | Yes | Application UUID |
| `url` | Yes | Webhook endpoint URL |
| `subscriptions` | Yes | Array of event types (e.g., `["message.created"]`) |

#### `applications_webhooks_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Webhook UUID |
| `url` | No | Webhook URL |
| `subscriptions` | No | Event types array |

#### `applications_webhooks_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Webhook UUID |

---

### Users

#### `users_list`
List users for an account.

#### `users_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |

#### `users_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Full name |
| `email` | Yes | Email address |
| `password` | No | Password (min 8 chars) |
| `role_uuid` | No | Role UUID |

#### `users_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `name` | No | Full name |
| `email` | No | Email |
| `password` | No | New password |

#### `users_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |

#### `users_change_service_status`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `status` | Yes | `"online"`, `"offline"`, `"busy"` |

#### `users_get_active_account`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |

#### `users_change_active_account`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `account_uuid` | Yes | Account UUID |

#### `users_add_account_channel` / `users_remove_account_channel`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `account_channel_uuid` | Yes | Channel UUID |

#### `users_attach_role` / `users_detach_role`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `role_uuid` | Yes | Role UUID |

#### `users_add_team` / `users_remove_team`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | User UUID |
| `team_uuid` | Yes | Team UUID |

---

### Contacts

#### `contacts_list`
List contacts. Supports temporal filters on `created_at` and `updated_at`.

#### `contacts_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |

#### `contacts_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Contact name |
| `phone` | No | Phone (e.g., `"+5511999999999"`) |
| `email` | No | Email |
| `notes` | No | Notes |

#### `contacts_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |
| `name` | No | Name |
| `phone` | No | Phone |
| `email` | No | Email |

#### `contacts_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |

#### `contacts_delete_multiple`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `uuids` | Yes | Array of contact UUIDs |

---

### Contact Messages

#### `contacts_messages_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `contact_uuid` | Yes | Contact UUID |
| `created_at` | No | Temporal filter |
| + common list params | | |

#### `contacts_send_message`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `contact_uuid` | Yes | Contact UUID |
| `type` | Yes | `"text"`, `"media"`, `"template"`, `"internal"`, `"reply"` |
| `content` | No | Text content (for text/internal types) |
| `media_url` | No | Media URL (for media type) |
| `template_uuid` | No | Template UUID (for template type) |
| `reply_to_uuid` | No | Message UUID to reply to (for reply type) |
| `account_channel_uuid` | No | Channel to send from |

#### `contacts_send_message_by_phone`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `contact_channel_uid` | Yes | Phone number or channel UID |
| `type` | Yes | Message type |
| `content` | No | Text content |

---

### Contact Attendances

#### `contacts_attendances_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `contact_uuid` | Yes | Contact UUID |

#### `contacts_close`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |
| `reason` | No | Close reason |

#### `contacts_forward`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |
| `user_uuid` | No | Target user |
| `team_uuid` | No | Target team |

#### `contacts_mark_as_read` / `contacts_mark_as_unread`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |

#### `contacts_distribute`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |
| `user_uuid` | No | Target user |
| `team_uuid` | No | Target team |

#### `contacts_add_tag` / `contacts_remove_tag`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Contact UUID |
| `tag_uuid` | No | Tag UUID |

---

### Chats

#### `chats_list`
List chats with rich filtering support.

| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `status` | No | `"open"`, `"closed"`, `"pending"` |
| `read_status` | No | `"read"`, `"unread"` |
| `assigned` | No | `"me"`, `"team"`, `"unassigned"`, or user UUID |
| `filters` | No | Additional API filter syntax |
| `created_at` | No | Temporal filter |
| `updated_at` | No | Temporal filter |
| + common list params | | |

---

### Campaigns

#### `campaigns_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `status` | No | Filter by status |
| `created_at` | No | Temporal filter |

#### `campaigns_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Campaign UUID |

#### `campaigns_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Campaign name |
| `description` | No | Description |
| `template_uuid` | No | Template UUID |
| `account_channel_uuid` | No | Channel UUID |
| `scheduled_at` | No | ISO 8601 date |

#### `campaigns_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Campaign UUID |
| `name` | No | Name |
| `scheduled_at` | No | Schedule date |

#### `campaigns_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Campaign UUID |

---

### Tags

#### `tags_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `category` | No | Filter by category (e.g., `"IMPORTED"`) |

#### `tags_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Tag UUID |

#### `tags_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Tag name |
| `color` | No | Color hex or name |
| `category` | No | Category |

#### `tags_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Tag UUID |
| `name` | No | Name |
| `color` | No | Color |

#### `tags_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Tag UUID |

---

### Attendances

#### `attendances_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `status` | No | Filter by status |
| `created_at` | No | Temporal filter |
| `updated_at` | No | Temporal filter |

#### `attendances_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Attendance UUID |

#### `attendances_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `contact_uuid` | No | Contact UUID |
| `user_uuid` | No | Assigned user UUID |
| `team_uuid` | No | Assigned team UUID |
| `account_channel_uuid` | No | Channel UUID |

#### `attendances_change_status`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Attendance UUID |
| `status` | Yes | New status |
| `reason` | No | Reason |

#### `attendances_add_participant`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Attendance UUID |
| `user_uuid` | Yes | User UUID to add |

---

### Teams

#### `teams_list`
List teams for an account.

#### `teams_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Team UUID |

#### `teams_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Team name |
| `description` | No | Description |

#### `teams_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Team UUID |
| `name` | No | Name |
| `description` | No | Description |

#### `teams_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Team UUID |

---

### Messages

#### `messages_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Message UUID |

#### `messages_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `created_at` | No | Temporal filter |
| `status` | No | Filter by status |
| `type` | No | Filter by type |

#### `messages_send`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `contact_uuid` | No | Target contact |
| `type` | Yes | Message type |
| `content` | No | Text content |
| `media_url` | No | Media URL |
| `template_uuid` | No | Template UUID |
| `account_channel_uuid` | No | Channel UUID |

#### `messages_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Message UUID |
| `content` | No | Updated content |

#### `messages_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Message UUID |

---

### Templates

#### `templates_list`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `status` | No | `"approved"`, `"pending"`, `"rejected"` |
| `category` | No | Filter by category |

#### `templates_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Template UUID |

#### `templates_create`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `name` | Yes | Template name |
| `category` | No | `"MARKETING"`, `"UTILITY"`, `"AUTHENTICATION"` |
| `language` | No | `"pt_BR"`, `"en_US"`, etc. |
| `body` | No | Template body. Use `{{1}}`, `{{2}}` for variables |
| `header` | No | Header object `{type, text, media_url}` |
| `footer` | No | Footer text |
| `buttons` | No | Array of button objects |

#### `templates_update`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Template UUID |
| `name` | No | Name |
| `body` | No | Body text |
| `footer` | No | Footer |

#### `templates_delete`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Template UUID |

---

### Roles and Permissions

#### `roles_list`
List all available roles.

#### `roles_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Role UUID |
| `include` | No | Include permissions with `"permissions"` |

#### `permissions_list`
List all available permissions.

#### `permissions_show`
| Parameter | Required | Description |
|-----------|----------|-------------|
| `uuid` | Yes | Permission UUID |

---

### Uploads

#### `uploads_file`
Upload a file to Poli Digital. Two modes:

**Mode 1 - From URL:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `file_url` | Yes | URL of file to fetch and upload |
| `filename` | No | Override filename |

**Mode 2 - From Base64:**
| Parameter | Required | Description |
|-----------|----------|-------------|
| `account_uuid` | No | Uses env default |
| `file_base64` | Yes | Base64-encoded file content |
| `filename` | Yes | Filename with extension |
| `mime_type` | Yes | MIME type (e.g., `"image/jpeg"`) |

---

## Query Parameters and Filters

### Temporal Filters

For date/time fields like `created_at` and `updated_at`, use the Poli API filter syntax:

| Syntax | Example | Meaning |
|--------|---------|---------|
| `lt(value)` | `lt(2024-12-31)` | Before date |
| `gt(value)` | `gt(2024-01-01)` | After date |
| `between(v1,v2)` | `between(2024-01-01,2024-12-31)` | Between dates |
| `in(v1,v2)` | `in(2024-01-15,2024-02-20)` | Specific dates |

**Example:**
```
contacts_list with created_at="gt(2024-06-01)"
```

### Ordering

Prefix field name with `-` for descending order:
- `order="created_at"` - ascending
- `order="-created_at"` - descending
- `order="-updated_at"` - most recently updated first

### Include

Pass a comma-separated list of relation names to eagerly load:
```
contacts_show with include="channel,tags,last_message"
```

---

## Error Handling

All tools return structured JSON responses. On error:

```json
{
  "error": {
    "code": "HTTP_ERROR",
    "message": "HTTP 422 Unprocessable Entity for POST /contacts",
    "name": "HttpError"
  }
}
```

Error codes:
| Code | Description |
|------|-------------|
| `HTTP_ERROR` | API returned a non-2xx response |
| `VALIDATION_ERROR` | Input validation failed |
| `CONFIGURATION_ERROR` | Missing/invalid environment configuration |
| `AUTHENTICATION_ERROR` | Auth failure |
| `UNKNOWN_ERROR` | Unexpected error |

The `isError: true` flag is also set on the MCP response so clients can detect errors programmatically.
