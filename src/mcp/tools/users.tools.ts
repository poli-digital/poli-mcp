import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliUsersRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const userListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
});

/**
 * Registers all user-related MCP tools.
 */
export function registerUserTools(
  server: McpServer,
  repo: PoliUsersRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'users_list',
    {
      description: 'List all users for an account. Supports pagination, search, and ordering.',
      inputSchema: userListSchema,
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
    'users_show',
    {
      description: 'Get a single user by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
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
    'users_create',
    {
      description: 'Create a new user in an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('User full name'),
        email: z.string().email().describe('User email address'),
        password: z.string().min(8).optional().describe('User password (min 8 characters)'),
        role_uuid: uuidSchema.optional().describe('Role UUID to assign to the user'),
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
    'users_update',
    {
      description: 'Update an existing user by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        name: z.string().optional().describe('User full name'),
        email: z.string().email().optional().describe('User email address'),
        password: z.string().min(8).optional().describe('New password (min 8 characters)'),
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
    'users_delete',
    {
      description: 'Delete a user by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('User UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'User deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_change_service_status',
    {
      description: 'Change the service (online/offline) status of a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        status: z.string().describe('Service status (e.g., "online", "offline", "busy")'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.changeServiceStatus(input.uuid, { status: input.status });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Service status updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_get_active_account',
    {
      description: 'Get the currently active account for a user.',
      inputSchema: z.object({ uuid: uuidSchema.describe('User UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.getActiveAccount(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_change_active_account',
    {
      description: 'Change the active account context for a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        account_uuid: uuidSchema.describe('Account UUID to set as active'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.changeActiveAccount(input.uuid, {
          account_uuid: input.account_uuid,
        });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Active account changed', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_add_account_channel',
    {
      description: 'Add an account channel to a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        account_channel_uuid: uuidSchema.describe('Account channel UUID to add'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.addAccountChannel(input.uuid, {
          account_channel_uuid: input.account_channel_uuid,
        });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Account channel added to user', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_remove_account_channel',
    {
      description: 'Remove an account channel from a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        account_channel_uuid: uuidSchema.describe('Account channel UUID to remove'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.removeAccountChannel(input.uuid, {
          account_channel_uuid: input.account_channel_uuid,
        });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({
          message: 'Account channel removed from user',
          data: result.value,
        });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_attach_role',
    {
      description: 'Attach a role to a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        role_uuid: uuidSchema.describe('Role UUID to attach'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.attachRole(input.uuid, { role_uuid: input.role_uuid });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Role attached to user', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_detach_role',
    {
      description: 'Detach a role from a user.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        role_uuid: uuidSchema.describe('Role UUID to detach'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.detachRole(input.uuid, { role_uuid: input.role_uuid });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Role detached from user', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_add_team',
    {
      description: 'Add a user to a team.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        team_uuid: uuidSchema.describe('Team UUID to add the user to'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.addTeam(input.uuid, { team_uuid: input.team_uuid });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'User added to team', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'users_remove_team',
    {
      description: 'Remove a user from a team.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('User UUID'),
        team_uuid: uuidSchema.describe('Team UUID to remove the user from'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.removeTeam(input.uuid, { team_uuid: input.team_uuid });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'User removed from team', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
