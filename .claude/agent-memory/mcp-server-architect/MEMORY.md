# MCP Server Architect Memory

## Project: poli-mcp
Location: `/Users/gabrielhenrique/Work/MCPs/Poli/poli-mcp`

## Key Architectural Decisions

### MCP SDK API (v1.27+)
- Use `server.registerTool(name, { description, inputSchema }, callback)` — NOT the deprecated `server.tool()` overload
- `inputSchema` takes a full Zod schema object (e.g., `z.object({...})`), NOT `.shape`
- Return type from tool callbacks is `CallToolResult` from `@modelcontextprotocol/sdk/types.js`
- Import `CallToolResult` directly from the SDK and use it as return type for response helpers

### Response Helpers
- `successResponse(data)` → `CallToolResult` with `content: [{type: 'text', text: JSON.stringify(data)}]`
- `errorResponse(baseError)` → `CallToolResult` with `isError: true`
- `unknownErrorResponse(unknown)` → `CallToolResult` with `isError: true`
- Located in `src/shared/utils/mcp-response.utils.ts`

### Repository ListParams Pattern
- All `*ListParams` interfaces must include `[key: string]: string | number | boolean | undefined`
- Required for compatibility with `buildListQueryParams()` which has that index signature

### Tool Naming Convention
- `{domain}_{action}` — e.g., `contacts_list`, `contacts_send_message`
- Account channels: `account_channels_{action}`
- App sub-resources: `applications_tokens_{action}`, `applications_webhooks_{action}`

### DI Pattern
- Manual DI in `src/mcp/server.ts` — instantiate all repos, pass to register functions
- Each domain gets its own `register*Tools(server, repo, config)` function
- Config passed as `AppConfig` for `resolveAccountUuid()` helper

### Config
- `POLI_API_TOKEN` — required bearer token
- `POLI_ACCOUNT_UUID` — required default account (auto-resolved when param omitted)
- `POLI_BASE_URL` — optional, defaults to `https://foundation-api.poli.digital/v3`

### Runtime
- Bun as runtime (`bun run src/index.ts`)
- ESM module format (`"type": "module"`)
- `moduleResolution: "bundler"` in tsconfig
