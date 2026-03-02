import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliTemplatesRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const templateListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  status: z
    .string()
    .optional()
    .describe('Filter by template status (e.g., "approved", "pending", "rejected")'),
  category: z.string().optional().describe('Filter by template category'),
});

const buttonSchema = z.object({
  type: z.string().describe('Button type (e.g., "QUICK_REPLY", "URL", "PHONE_NUMBER")'),
  text: z.string().describe('Button label'),
  url: z.string().url().optional().describe('Button URL (for URL type)'),
  phone_number: z.string().optional().describe('Phone number (for PHONE_NUMBER type)'),
});

const headerSchema = z.object({
  type: z
    .enum(['text', 'media', 'image', 'video', 'document'])
    .optional()
    .describe('Header type'),
  text: z.string().optional().describe('Header text (if type is text)'),
  media_url: z.string().url().optional().describe('Header media URL'),
});

/**
 * Registers all template-related MCP tools.
 */
export function registerTemplateTools(
  server: McpServer,
  repo: PoliTemplatesRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'templates_list',
    {
      description:
        'List all message templates for an account. Supports filtering by status and category.',
      inputSchema: templateListSchema,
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
    'templates_show',
    {
      description: 'Get a single template by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Template UUID'),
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
    'templates_create',
    {
      description: 'Create a new message template for an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('Template name (unique within the account)'),
        category: z
          .string()
          .optional()
          .describe('Template category (e.g., "MARKETING", "UTILITY", "AUTHENTICATION")'),
        language: z
          .string()
          .optional()
          .describe('Template language code (e.g., "pt_BR", "en_US")'),
        body: z
          .string()
          .optional()
          .describe('Template body text. Use {{1}}, {{2}} for variables'),
        header: headerSchema
          .optional()
          .describe('Template header configuration'),
        footer: z.string().optional().describe('Template footer text'),
        buttons: z.array(buttonSchema).optional().describe('Template buttons'),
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
    'templates_update',
    {
      description: 'Update an existing template by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Template UUID'),
        name: z.string().optional().describe('Template name'),
        body: z.string().optional().describe('Template body text'),
        footer: z.string().optional().describe('Template footer text'),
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
    'templates_delete',
    {
      description: 'Delete a template by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Template UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Template deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
