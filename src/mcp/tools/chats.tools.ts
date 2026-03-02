import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, temporalFilterSchema } from '../../shared/validation/index.js';
import type { PoliChatsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const chatListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  status: z
    .string()
    .optional()
    .describe('Filter by chat status (e.g., "open", "closed", "pending")'),
  read_status: z.string().optional().describe('Filter by read status (e.g., "read", "unread")'),
  assigned: z
    .string()
    .optional()
    .describe('Filter by assignment (e.g., "me", "team", "unassigned", or user UUID)'),
  filters: z
    .string()
    .optional()
    .describe('Additional comma-separated filters (API-specific filter syntax)'),
  created_at: temporalFilterSchema,
  updated_at: temporalFilterSchema,
});

/**
 * Registers all chat-related MCP tools.
 */
export function registerChatTools(
  server: McpServer,
  repo: PoliChatsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'chats_list',
    {
      description:
        'List all chats for an account. Supports rich filtering by status, read status, assignment, pagination, search, and temporal filters.',
      inputSchema: chatListSchema,
    },
    async (input) => {
      try {
        const { account_uuid, ...params } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.list(accountUuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
