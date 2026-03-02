import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, temporalFilterSchema } from '../../shared/validation/index.js';
import type { PoliMessagesRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const messageListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  created_at: temporalFilterSchema,
  status: z.string().optional().describe('Filter by message status'),
  type: z.string().optional().describe('Filter by message type'),
});

/**
 * Registers all standalone message-related MCP tools.
 */
export function registerMessageTools(
  server: McpServer,
  repo: PoliMessagesRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'messages_show',
    {
      description: 'Get a single message by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Message UUID'),
        include: z.string().optional().describe('Comma-separated extra fields to include'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.show(input.uuid, input.include);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'messages_list',
    {
      description:
        'List all messages for an account. Supports pagination, search, ordering, and temporal filters.',
      inputSchema: messageListSchema,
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

  server.registerTool(
    'messages_send',
    {
      description:
        'Send a message from an account. Use contacts_send_message to send to a specific contact.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        contact_uuid: uuidSchema.optional().describe('Target contact UUID'),
        type: z
          .enum(['text', 'media', 'template', 'internal', 'reply'])
          .describe('Message type'),
        content: z.string().optional().describe('Message text content'),
        media_url: z.string().url().optional().describe('URL of media file'),
        template_uuid: uuidSchema.optional().describe('Template UUID'),
        account_channel_uuid: uuidSchema.optional().describe('Channel UUID to send from'),
      }),
    },
    async (input) => {
      try {
        const { account_uuid, ...body } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.send(accountUuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'messages_update',
    {
      description: 'Update an existing message by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Message UUID'),
        content: z.string().optional().describe('Updated message content'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.update(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'messages_delete',
    {
      description: 'Delete a message by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Message UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Message deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
