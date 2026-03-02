import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliApplicationsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const appListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
});

const tokenListSchema = listQuerySchema.extend({
  app_uuid: uuidSchema.describe('Application UUID'),
});

const webhookListSchema = listQuerySchema.extend({
  app_uuid: uuidSchema.describe('Application UUID'),
});

/**
 * Registers all application, token, and webhook MCP tools.
 */
export function registerApplicationTools(
  server: McpServer,
  repo: PoliApplicationsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  // ---- Applications ----

  server.registerTool(
    'applications_list',
    {
      description: 'List all applications for an account. Supports pagination, search, and ordering.',
      inputSchema: appListSchema,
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
    'applications_show',
    {
      description: 'Get a single application by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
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
    'applications_create',
    {
      description: 'Create a new application in an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('Application name'),
        description: z.string().optional().describe('Application description'),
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
    'applications_update',
    {
      description: 'Update an existing application by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
        name: z.string().optional().describe('Application name'),
        description: z.string().optional().describe('Application description'),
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
    'applications_delete',
    {
      description: 'Delete an application by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Application UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Application deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_change_publication',
    {
      description: 'Change the visibility/publication status of an application.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
        published: z.boolean().optional().describe('Whether the application is published/visible'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.changePublication(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Application publication updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_change_status',
    {
      description: 'Change the status of an application (e.g., active, inactive).',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
        status: z.string().describe('New application status'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.changeStatus(input.uuid, { status: input.status });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Application status updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_subscribe',
    {
      description: 'Subscribe an account to an application.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
        account_uuid: uuidSchema.optional().describe('Account UUID to subscribe'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.subscribe(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Account subscribed to application', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_unsubscribe',
    {
      description: 'Unsubscribe an account from an application.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Application UUID'),
        account_uuid: uuidSchema.optional().describe('Account UUID to unsubscribe'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.unsubscribe(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({
          message: 'Account unsubscribed from application',
          data: result.value,
        });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Tokens ----

  server.registerTool(
    'applications_tokens_list',
    {
      description: 'List all API tokens for an application.',
      inputSchema: tokenListSchema,
    },
    async (input) => {
      try {
        const { app_uuid, ...params } = input;
        const result = await repo.listTokens(app_uuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_tokens_show',
    {
      description: 'Get a single API token by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Token UUID'),
        include: z.string().optional().describe('Comma-separated extra fields to include'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.showToken(input.uuid, input.include);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_tokens_create',
    {
      description: 'Create a new API token for an application.',
      inputSchema: z.object({
        app_uuid: uuidSchema.describe('Application UUID'),
        name: z.string().optional().describe('Token name or label'),
        expires_at: z.string().datetime().optional().describe('Token expiration date (ISO 8601)'),
      }),
    },
    async (input) => {
      try {
        const { app_uuid, ...body } = input;
        const result = await repo.createToken(app_uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_tokens_update',
    {
      description: 'Update an existing API token by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Token UUID'),
        name: z.string().optional().describe('Token name or label'),
        expires_at: z.string().datetime().optional().describe('Token expiration date (ISO 8601)'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.updateToken(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_tokens_delete',
    {
      description: 'Delete an API token by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Token UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.deleteToken(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Token deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_tokens_delete_all',
    {
      description:
        'Delete all API tokens for an application. Requires a confirmation string.',
      inputSchema: z.object({
        app_uuid: uuidSchema.describe('Application UUID'),
        confirmation: z.string().min(1).describe('Confirmation string as required by the API'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.deleteAllTokens(input.app_uuid, input.confirmation);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'All tokens deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Webhooks ----

  server.registerTool(
    'applications_webhooks_list',
    {
      description: 'List all webhooks for an application.',
      inputSchema: webhookListSchema,
    },
    async (input) => {
      try {
        const { app_uuid, ...params } = input;
        const result = await repo.listWebhooks(app_uuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_webhooks_show',
    {
      description: 'Get a single webhook by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Webhook UUID'),
        include: z.string().optional().describe('Comma-separated extra fields to include'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.showWebhook(input.uuid, input.include);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_webhooks_create',
    {
      description:
        'Create a new webhook for an application with a URL and event subscriptions.',
      inputSchema: z.object({
        app_uuid: uuidSchema.describe('Application UUID'),
        url: z.string().url().describe('Webhook endpoint URL'),
        subscriptions: z
          .array(z.string())
          .describe(
            'List of event types to subscribe to (e.g., ["message.created", "attendance.updated"])',
          ),
      }),
    },
    async (input) => {
      try {
        const { app_uuid, ...body } = input;
        const result = await repo.createWebhook(app_uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_webhooks_update',
    {
      description: 'Update an existing webhook by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Webhook UUID'),
        url: z.string().url().optional().describe('Webhook endpoint URL'),
        subscriptions: z
          .array(z.string())
          .optional()
          .describe('List of event types to subscribe to'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.updateWebhook(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'applications_webhooks_delete',
    {
      description: 'Delete a webhook by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Webhook UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.deleteWebhook(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Webhook deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
