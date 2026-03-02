import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import type { PoliAuthRepository } from '../../infrastructure/repositories/index.js';

/**
 * Registers all authentication-related MCP tools.
 */
export function registerAuthTools(server: McpServer, repo: PoliAuthRepository): void {
  server.registerTool(
    'auth_login',
    {
      description:
        'Authenticate with the Poli Digital API using email and password. Returns an access token.',
      inputSchema: z.object({
        email: z.string().email().describe('User email address'),
        password: z.string().min(1).describe('User password'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.login({ email: input.email, password: input.password });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'auth_get_me',
    {
      description: 'Get the currently authenticated user profile and account information.',
      inputSchema: z.object({}),
    },
    async () => {
      try {
        const result = await repo.getMe();
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'auth_logout',
    {
      description: 'Log out the currently authenticated user and invalidate the session token.',
      inputSchema: z.object({}),
    },
    async () => {
      try {
        const result = await repo.logout();
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Logged out successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
