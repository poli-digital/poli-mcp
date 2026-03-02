import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok, err } from 'neverthrow';
import { registerContactTools } from '../../../mcp/tools/contacts.tools.js';
import type { PoliContactsRepository } from '../../../infrastructure/repositories/index.js';
import { HttpError } from '../../../shared/errors/index.js';
import { MockMcpServer, asMcpServer } from '../../helpers/mock-server.js';
import { mockConfig, TEST_UUID, TEST_ACCOUNT_UUID, parseContent } from '../../helpers/results.js';

function makeRepo(): PoliContactsRepository {
  return {
    list: vi.fn(),
    show: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    deleteMultiple: vi.fn(),
    listMessages: vi.fn(),
    sendMessage: vi.fn(),
    sendMessageByPhone: vi.fn(),
    listAttendances: vi.fn(),
    closeAttendance: vi.fn(),
    forwardAttendance: vi.fn(),
    markAsRead: vi.fn(),
    markAsUnread: vi.fn(),
    distribute: vi.fn(),
    addTag: vi.fn(),
    removeTag: vi.fn(),
    importContacts: vi.fn(),
  } as unknown as PoliContactsRepository;
}

describe('registerContactTools', () => {
  let server: MockMcpServer;
  let repo: PoliContactsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = makeRepo();
    registerContactTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers all contact tools', () => {
    expect(server.isRegistered(
      'contacts_list', 'contacts_show', 'contacts_create', 'contacts_update',
      'contacts_delete', 'contacts_delete_multiple',
      'contacts_messages_list', 'contacts_send_message', 'contacts_send_message_by_phone',
      'contacts_attendances_list', 'contacts_close', 'contacts_forward',
      'contacts_mark_as_read', 'contacts_mark_as_unread', 'contacts_distribute',
      'contacts_add_tag', 'contacts_remove_tag',
    )).toBe(true);
  });

  describe('contacts_list', () => {
    it('uses config account UUID when no account_uuid is provided', async () => {
      vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
      await server.callTool('contacts_list', {});
      expect(repo.list).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
    });

    it('uses provided account_uuid when given', async () => {
      const customUuid = '11111111-2222-3333-4444-555555555555';
      vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
      await server.callTool('contacts_list', { account_uuid: customUuid });
      expect(repo.list).toHaveBeenCalledWith(customUuid, expect.any(Object));
    });

    it('returns success response', async () => {
      const data = { data: [{ uuid: TEST_UUID, name: 'Alice' }] };
      vi.mocked(repo.list).mockResolvedValue(ok(data));
      const result = await server.callTool('contacts_list', {});
      expect(result.isError).toBeUndefined();
      expect(parseContent(result)).toEqual(data);
    });

    it('returns error on failure', async () => {
      vi.mocked(repo.list).mockResolvedValue(err(new HttpError(403, 'Forbidden')));
      const result = await server.callTool('contacts_list', {});
      expect(result.isError).toBe(true);
    });
  });

  describe('contacts_show', () => {
    it('calls repo.show with uuid and include', async () => {
      vi.mocked(repo.show).mockResolvedValue(ok({ data: { uuid: TEST_UUID } }));
      await server.callTool('contacts_show', { uuid: TEST_UUID, include: 'attributes' });
      expect(repo.show).toHaveBeenCalledWith(TEST_UUID, 'attributes');
    });
  });

  describe('contacts_create', () => {
    it('uses config account UUID by default', async () => {
      vi.mocked(repo.create).mockResolvedValue(ok({ data: {} }));
      await server.callTool('contacts_create', { name: 'Bob' });
      expect(repo.create).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.objectContaining({ name: 'Bob' }));
    });
  });

  describe('contacts_delete', () => {
    it('returns success message on deletion', async () => {
      vi.mocked(repo.delete).mockResolvedValue(ok({}));
      const result = await server.callTool('contacts_delete', { uuid: TEST_UUID });
      expect(result.isError).toBeUndefined();
      expect(parseContent(result).message).toBe('Contact deleted successfully');
    });
  });

  describe('contacts_delete_multiple', () => {
    it('passes uuids array to repo', async () => {
      vi.mocked(repo.deleteMultiple).mockResolvedValue(ok({}));
      await server.callTool('contacts_delete_multiple', { uuids: [TEST_UUID] });
      expect(repo.deleteMultiple).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, { uuids: [TEST_UUID] });
    });
  });

  describe('contacts_send_message', () => {
    it('passes message body to repo', async () => {
      vi.mocked(repo.sendMessage).mockResolvedValue(ok({ data: {} }));
      await server.callTool('contacts_send_message', {
        contact_uuid: TEST_UUID,
        type: 'text',
        content: 'Hello',
      });
      expect(repo.sendMessage).toHaveBeenCalledWith(TEST_UUID, expect.objectContaining({ type: 'text', content: 'Hello' }));
    });
  });

  describe('contacts_send_message_by_phone', () => {
    it('uses config account UUID by default', async () => {
      vi.mocked(repo.sendMessageByPhone).mockResolvedValue(ok({ data: {} }));
      await server.callTool('contacts_send_message_by_phone', {
        contact_channel_uid: '+5511999999999',
        type: 'text',
        content: 'Hi',
      });
      expect(repo.sendMessageByPhone).toHaveBeenCalledWith(
        TEST_ACCOUNT_UUID, '+5511999999999', expect.any(Object),
      );
    });
  });

  describe('contacts_close', () => {
    it('returns "Attendance closed" on success', async () => {
      vi.mocked(repo.closeAttendance).mockResolvedValue(ok({}));
      const result = await server.callTool('contacts_close', { uuid: TEST_UUID });
      expect(parseContent(result).message).toBe('Attendance closed');
    });
  });

  describe('contacts_forward', () => {
    it('forwards with team_uuid', async () => {
      vi.mocked(repo.forwardAttendance).mockResolvedValue(ok({}));
      await server.callTool('contacts_forward', { uuid: TEST_UUID, team_uuid: TEST_UUID });
      expect(repo.forwardAttendance).toHaveBeenCalledWith(TEST_UUID, expect.objectContaining({ team_uuid: TEST_UUID }));
    });
  });

  describe('contacts_mark_as_read', () => {
    it('calls repo.markAsRead', async () => {
      vi.mocked(repo.markAsRead).mockResolvedValue(ok({}));
      await server.callTool('contacts_mark_as_read', { uuid: TEST_UUID });
      expect(repo.markAsRead).toHaveBeenCalledWith(TEST_UUID);
    });
  });

  describe('contacts_mark_as_unread', () => {
    it('calls repo.markAsUnread', async () => {
      vi.mocked(repo.markAsUnread).mockResolvedValue(ok({}));
      await server.callTool('contacts_mark_as_unread', { uuid: TEST_UUID });
      expect(repo.markAsUnread).toHaveBeenCalledWith(TEST_UUID);
    });
  });

  describe('contacts_add_tag', () => {
    it('calls repo.addTag', async () => {
      vi.mocked(repo.addTag).mockResolvedValue(ok({}));
      await server.callTool('contacts_add_tag', { uuid: TEST_UUID, tag_uuid: TEST_UUID });
      expect(repo.addTag).toHaveBeenCalledWith(TEST_UUID, expect.any(Object));
    });
  });

  describe('contacts_remove_tag', () => {
    it('calls repo.removeTag', async () => {
      vi.mocked(repo.removeTag).mockResolvedValue(ok({}));
      await server.callTool('contacts_remove_tag', { uuid: TEST_UUID });
      expect(repo.removeTag).toHaveBeenCalledWith(TEST_UUID, expect.any(Object));
    });
  });

  describe('error and exception handling', () => {
    it('returns errorResponse on repo error', async () => {
      vi.mocked(repo.show).mockResolvedValue(err(new HttpError(404, 'Not Found')));
      const result = await server.callTool('contacts_show', { uuid: TEST_UUID });
      expect(result.isError).toBe(true);
      expect(parseContent(result).error.code).toBe('HTTP_ERROR');
    });

    it('returns unknownErrorResponse on unexpected throw', async () => {
      vi.mocked(repo.show).mockRejectedValue(new Error('unexpected'));
      const result = await server.callTool('contacts_show', { uuid: TEST_UUID });
      expect(result.isError).toBe(true);
      expect(parseContent(result).error.code).toBe('UNKNOWN_ERROR');
    });
  });
});
