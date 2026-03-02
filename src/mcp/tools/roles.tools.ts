import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema } from '../../shared/validation/index.js';
import type { PoliRolesRepository } from '../../infrastructure/repositories/index.js';

/**
 * Registers all role and permission-related MCP tools.
 */
export function registerRoleTools(server: McpServer, repo: PoliRolesRepository): void {
  server.registerTool(
    'roles_list',
    {
      description:
        'List all available roles. Roles are used to control user access and permissions.',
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
    'roles_show',
    {
      description: 'Get a single role by UUID, including its associated permissions.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Role UUID'),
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
    'permissions_list',
    {
      description: 'List all available permissions in the system.',
      inputSchema: listQuerySchema,
    },
    async (input) => {
      try {
        const result = await repo.listPermissions(input);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'permissions_show',
    {
      description: 'Get a single permission by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Permission UUID'),
        include: z.string().optional().describe('Comma-separated extra fields to include'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.showPermission(input.uuid, input.include);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
