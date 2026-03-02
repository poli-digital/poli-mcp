import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliAccountsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const channelListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
});

/**
 * Registers all account and account-channel MCP tools.
 */
export function registerAccountTools(
  server: McpServer,
  repo: PoliAccountsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  // ---- Accounts ----

  server.registerTool(
    'accounts_list',
    {
      description:
        'List all accounts from the current user. Supports pagination, search, and ordering.',
      inputSchema: listQuerySchema,
    },
    async (input) => {
      try {
        const result = await repo.list(input);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'accounts_show',
    {
      description: 'Get a single account by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account UUID'),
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
    'accounts_create',
    {
      description: 'Create a new account.',
      inputSchema: z.object({
        name: z.string().min(1).describe('Account name'),
        email: z.string().email().optional().describe('Account email'),
        phone: z.string().optional().describe('Account phone number'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.create(input);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'accounts_update',
    {
      description: 'Update an existing account by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account UUID'),
        name: z.string().optional().describe('Account name'),
        email: z.string().email().optional().describe('Account email'),
        phone: z.string().optional().describe('Account phone number'),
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
    'accounts_delete',
    {
      description: 'Delete an account by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Account UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Account deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'accounts_change_subscription',
    {
      description: 'Change the subscription plan for an account.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account UUID'),
        plan: z.string().optional().describe('Subscription plan name or ID'),
        status: z.string().optional().describe('Subscription status'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.changeSubscription(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Subscription changed successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Account Channels ----

  server.registerTool(
    'account_channels_list',
    {
      description:
        'List all channels for an account. Supports pagination, search, and ordering.',
      inputSchema: channelListSchema,
    },
    async (input) => {
      try {
        const { account_uuid, ...params } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.listChannels(accountUuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_show',
    {
      description: 'Get a single account channel by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        include: z.string().optional().describe('Comma-separated extra fields to include'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.showChannel(input.uuid, input.include);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_create',
    {
      description: 'Create a new account channel.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().optional().describe('Channel name'),
        type: z.string().optional().describe('Channel type (e.g., "whatsapp", "webchat")'),
      }),
    },
    async (input) => {
      try {
        const { account_uuid, ...body } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.createChannel(accountUuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_update',
    {
      description: 'Update an existing account channel by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        name: z.string().optional().describe('Channel name'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.updateChannel(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_config',
    {
      description: 'Update the configuration of an account channel.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        config_key: z.string().optional().describe('Configuration key to set'),
        config_value: z.string().optional().describe('Configuration value to set'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.configChannel(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Channel config updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_status',
    {
      description: 'Change the status of an account channel.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        status: z.string().describe('New channel status'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.statusChannel(input.uuid, { status: input.status });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Channel status updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_integrator',
    {
      description: 'Change the integrator of an account channel.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        integrator: z.string().optional().describe('Integrator name or ID'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.integratorChannel(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Channel integrator updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_external_connection',
    {
      description: 'Change the external connection settings of an account channel.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        connection_id: z.string().optional().describe('External connection identifier'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.externalConnectionChannel(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({
          message: 'Channel external connection updated',
          data: result.value,
        });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_display_on_webchat',
    {
      description: 'Toggle whether an account channel is displayed on webchat.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Account channel UUID'),
        display: z.boolean().describe('Whether to display this channel on webchat'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.displayOnWebchatChannel(input.uuid, { display: input.display });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Channel webchat display updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'account_channels_delete',
    {
      description: 'Delete an account channel by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Account channel UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.deleteChannel(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({
          message: 'Account channel deleted successfully',
          data: result.value,
        });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
