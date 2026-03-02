import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, temporalFilterSchema } from '../../shared/validation/index.js';
import type { PoliAttendancesRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const attendanceListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  status: z.string().optional().describe('Filter by attendance status (e.g., "open", "closed")'),
  created_at: temporalFilterSchema,
  updated_at: temporalFilterSchema,
});

/**
 * Registers all attendance-related MCP tools.
 */
export function registerAttendanceTools(
  server: McpServer,
  repo: PoliAttendancesRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'attendances_list',
    {
      description:
        'List all attendances for an account. Supports pagination, search, ordering, and temporal filters.',
      inputSchema: attendanceListSchema,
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
    'attendances_show',
    {
      description: 'Get a single attendance by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Attendance UUID'),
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
    'attendances_create',
    {
      description: 'Create a new attendance for an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        contact_uuid: uuidSchema
          .optional()
          .describe('Contact UUID to associate the attendance with'),
        user_uuid: uuidSchema.optional().describe('User UUID to assign the attendance to'),
        team_uuid: uuidSchema.optional().describe('Team UUID to assign the attendance to'),
        account_channel_uuid: uuidSchema.optional().describe('Channel UUID'),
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
    'attendances_change_status',
    {
      description: 'Change the status of an attendance (e.g., open, closed, pending).',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Attendance UUID'),
        status: z
          .string()
          .describe('New attendance status (e.g., "open", "closed", "pending")'),
        reason: z.string().optional().describe('Reason for status change'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.changeStatus(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Attendance status updated', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'attendances_add_participant',
    {
      description: 'Add a participant (user) to an attendance.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Attendance UUID'),
        user_uuid: uuidSchema.describe('User UUID to add as participant'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.addParticipant(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Participant added to attendance', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
