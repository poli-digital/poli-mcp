import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, temporalFilterSchema } from '../../shared/validation/index.js';
import type { PoliCampaignsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const campaignListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  status: z.string().optional().describe('Filter by campaign status'),
  created_at: temporalFilterSchema,
});

/**
 * Registers all campaign-related MCP tools.
 */
export function registerCampaignTools(
  server: McpServer,
  repo: PoliCampaignsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'campaigns_list',
    {
      description:
        'List all campaigns for an account. Supports pagination, search, ordering, and filtering by status.',
      inputSchema: campaignListSchema,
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
    'campaigns_show',
    {
      description: 'Get a single campaign by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Campaign UUID'),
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
    'campaigns_create',
    {
      description: 'Create a new campaign for an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('Campaign name'),
        description: z.string().optional().describe('Campaign description'),
        template_uuid: uuidSchema.optional().describe('Template UUID to use for this campaign'),
        account_channel_uuid: uuidSchema
          .optional()
          .describe('Channel UUID to send campaign messages through'),
        scheduled_at: z
          .string()
          .datetime()
          .optional()
          .describe('Campaign scheduled start date/time (ISO 8601)'),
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
    'campaigns_update',
    {
      description: 'Update an existing campaign by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Campaign UUID'),
        name: z.string().optional().describe('Campaign name'),
        description: z.string().optional().describe('Campaign description'),
        scheduled_at: z
          .string()
          .datetime()
          .optional()
          .describe('Campaign scheduled start date/time (ISO 8601)'),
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
    'campaigns_delete',
    {
      description: 'Delete a campaign by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Campaign UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Campaign deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
