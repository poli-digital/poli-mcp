import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, addressSchema } from '../../shared/validation/index.js';
import type { PoliOrganizationsRepository } from '../../infrastructure/repositories/index.js';

const organizationAttributesSchema = z.object({
  name: z.string().min(1).describe('Organization name'),
  phone: z.string().optional().describe('Organization phone number'),
  email: z.string().email().optional().describe('Organization email'),
  doc: z.string().optional().describe('Organization document number (CNPJ/CPF)'),
  segment: z.string().optional().describe('Business segment'),
  picture: z.string().url().optional().describe('URL to organization logo/picture'),
});

/**
 * Registers all organization-related MCP tools.
 */
export function registerOrganizationTools(
  server: McpServer,
  repo: PoliOrganizationsRepository,
): void {
  server.registerTool(
    'organizations_list',
    {
      description: 'List all organizations. Supports pagination, search, and ordering.',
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
    'organizations_show',
    {
      description: 'Get a single organization by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Organization UUID'),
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
    'organizations_create',
    {
      description: 'Create a new organization with attributes and optional addresses.',
      inputSchema: z.object({
        attributes: organizationAttributesSchema,
        addresses: z.array(addressSchema).optional().describe('List of organization addresses'),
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
    'organizations_update',
    {
      description: 'Update an existing organization by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Organization UUID'),
        attributes: organizationAttributesSchema.partial().optional(),
        addresses: z.array(addressSchema).optional().describe('List of organization addresses'),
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
    'organizations_delete',
    {
      description: 'Delete an organization by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Organization UUID'),
      }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Organization deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'organizations_change_subscription',
    {
      description: 'Change the subscription plan for an organization.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Organization UUID'),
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
}
