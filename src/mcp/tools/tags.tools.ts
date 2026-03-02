import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliTagsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const tagListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  category: z
    .string()
    .optional()
    .describe('Filter by tag category (e.g., "IMPORTED" for import tags)'),
});

/**
 * Registers all tag-related MCP tools.
 */
export function registerTagTools(
  server: McpServer,
  repo: PoliTagsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'tags_list',
    {
      description:
        'List all tags for an account. Supports filtering by category (e.g., category=IMPORTED for contact import tags).',
      inputSchema: tagListSchema,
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
    'tags_show',
    {
      description: 'Get a single tag by UUID. Useful for checking import status.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Tag UUID'),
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
    'tags_create',
    {
      description: 'Create a new tag for an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('Tag name'),
        color: z.string().optional().describe('Tag color (e.g., "#FF5733" or color name)'),
        category: z.string().optional().describe('Tag category'),
      }),
    },
    async (input) => {
      try {
        const { account_uuid, ...body } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.create(accountUuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'tags_update',
    {
      description: 'Update an existing tag by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Tag UUID'),
        name: z.string().optional().describe('Tag name'),
        color: z.string().optional().describe('Tag color'),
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
    'tags_delete',
    {
      description: 'Delete a tag by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Tag UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Tag deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
