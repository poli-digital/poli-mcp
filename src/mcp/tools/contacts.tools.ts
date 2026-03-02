import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { listQuerySchema, uuidSchema, temporalFilterSchema } from '../../shared/validation/index.js';
import type { PoliContactsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

const contactListSchema = listQuerySchema.extend({
  account_uuid: uuidSchema
    .optional()
    .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
  created_at: temporalFilterSchema,
  updated_at: temporalFilterSchema,
});

const messageListSchema = listQuerySchema.extend({
  contact_uuid: uuidSchema.describe('Contact UUID'),
  created_at: temporalFilterSchema,
});

const attendanceListSchema = listQuerySchema.extend({
  contact_uuid: uuidSchema.describe('Contact UUID'),
});

const messageTypeEnum = z.enum(['text', 'media', 'template', 'internal', 'reply']);

/**
 * Registers all contact-related MCP tools.
 */
export function registerContactTools(
  server: McpServer,
  repo: PoliContactsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'contacts_list',
    {
      description:
        'List all contacts for an account. Supports pagination, search, ordering, and temporal filters.',
      inputSchema: contactListSchema,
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
    'contacts_show',
    {
      description: 'Get a single contact by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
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
    'contacts_create',
    {
      description: 'Create a new contact in an account.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        name: z.string().min(1).describe('Contact full name'),
        phone: z.string().optional().describe('Contact phone number (e.g., "+5511999999999")'),
        email: z.string().email().optional().describe('Contact email address'),
        notes: z.string().optional().describe('Additional notes about the contact'),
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
    'contacts_update',
    {
      description: 'Update an existing contact by UUID.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        name: z.string().optional().describe('Contact full name'),
        phone: z.string().optional().describe('Contact phone number'),
        email: z.string().email().optional().describe('Contact email address'),
        notes: z.string().optional().describe('Additional notes about the contact'),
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
    'contacts_delete',
    {
      description: 'Delete a contact by UUID.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Contact UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.delete(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contact deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_delete_multiple',
    {
      description: 'Bulk delete multiple contacts by their UUIDs.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        uuids: z.array(uuidSchema).min(1).describe('Array of contact UUIDs to delete'),
      }),
    },
    async (input) => {
      try {
        const accountUuid = resolveAccountUuid(input.account_uuid);
        const result = await repo.deleteMultiple(accountUuid, { uuids: input.uuids });
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contacts deleted successfully', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Messages ----

  server.registerTool(
    'contacts_messages_list',
    {
      description: 'List all messages for a contact. Supports pagination and filtering.',
      inputSchema: messageListSchema,
    },
    async (input) => {
      try {
        const { contact_uuid, ...params } = input;
        const result = await repo.listMessages(contact_uuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_send_message',
    {
      description:
        'Send a message to a contact. Supports text, media, template, internal, and reply message types.',
      inputSchema: z.object({
        contact_uuid: uuidSchema.describe('Contact UUID'),
        type: messageTypeEnum.describe('Message type'),
        content: z
          .string()
          .optional()
          .describe('Message text content (for type=text or type=internal)'),
        media_url: z.string().url().optional().describe('URL of media file (for type=media)'),
        template_uuid: uuidSchema.optional().describe('Template UUID (for type=template)'),
        reply_to_uuid: uuidSchema
          .optional()
          .describe('UUID of message to reply to (for type=reply)'),
        account_channel_uuid: uuidSchema.optional().describe('Channel UUID to send from'),
      }),
    },
    async (input) => {
      try {
        const { contact_uuid, ...body } = input;
        const result = await repo.sendMessage(contact_uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_send_message_by_phone',
    {
      description:
        'Send a message to a contact identified by their phone number or contact channel UID.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        contact_channel_uid: z
          .string()
          .min(1)
          .describe('Contact channel UID (phone number or identifier)'),
        type: messageTypeEnum.describe('Message type'),
        content: z.string().optional().describe('Message text content'),
        media_url: z.string().url().optional().describe('URL of media file'),
        template_uuid: uuidSchema.optional().describe('Template UUID'),
      }),
    },
    async (input) => {
      try {
        const { account_uuid, contact_channel_uid, ...body } = input;
        const accountUuid = resolveAccountUuid(account_uuid);
        const result = await repo.sendMessageByPhone(accountUuid, contact_channel_uid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Attendances ----

  server.registerTool(
    'contacts_attendances_list',
    {
      description: 'List all attendances (chat sessions) for a contact.',
      inputSchema: attendanceListSchema,
    },
    async (input) => {
      try {
        const { contact_uuid, ...params } = input;
        const result = await repo.listAttendances(contact_uuid, params);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_close',
    {
      description: 'Close the current attendance/chat session for a contact.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        reason: z.string().optional().describe('Reason for closing the attendance'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.closeAttendance(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Attendance closed', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_forward',
    {
      description: 'Forward a contact to another agent, team, or queue.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        user_uuid: uuidSchema.optional().describe('UUID of the user to forward to'),
        team_uuid: uuidSchema.optional().describe('UUID of the team to forward to'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.forwardAttendance(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contact forwarded', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_mark_as_read',
    {
      description: 'Mark all messages in a contact conversation as read.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Contact UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.markAsRead(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contact marked as read', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_mark_as_unread',
    {
      description: 'Mark a contact conversation as unread.',
      inputSchema: z.object({ uuid: uuidSchema.describe('Contact UUID') }),
    },
    async (input) => {
      try {
        const result = await repo.markAsUnread(input.uuid);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contact marked as unread', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_distribute',
    {
      description: 'Distribute a contact to agents or queues based on routing rules.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        user_uuid: uuidSchema.optional().describe('Target user UUID'),
        team_uuid: uuidSchema.optional().describe('Target team UUID'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.distribute(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Contact distributed', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  // ---- Tags ----

  server.registerTool(
    'contacts_add_tag',
    {
      description: 'Add a tag to a contact.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        tag_uuid: uuidSchema.optional().describe('Tag UUID to add'),
        tag_name: z.string().optional().describe('Tag name to add (if creating on the fly)'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.addTag(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Tag added to contact', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );

  server.registerTool(
    'contacts_remove_tag',
    {
      description: 'Remove a tag from a contact.',
      inputSchema: z.object({
        uuid: uuidSchema.describe('Contact UUID'),
        tag_uuid: uuidSchema.optional().describe('Tag UUID to remove'),
      }),
    },
    async (input) => {
      try {
        const { uuid, ...body } = input;
        const result = await repo.removeTag(uuid, body);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse({ message: 'Tag removed from contact', data: result.value });
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
