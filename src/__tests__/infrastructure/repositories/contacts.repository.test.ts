import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok } from 'neverthrow';
import { PoliContactsRepository } from '../../../infrastructure/repositories/contacts.repository.js';
import type { HttpClient } from '../../../infrastructure/http/http-client.js';
import { TEST_UUID, TEST_ACCOUNT_UUID } from '../../helpers/results.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  postFormData: vi.fn(),
} as unknown as HttpClient;

describe('PoliContactsRepository', () => {
  let repo: PoliContactsRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = new PoliContactsRepository(mockHttp);
  });

  it('list — calls GET /accounts/:uuid/contacts with params', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID, { search: 'john', page: 2 });
    expect(mockHttp.get).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/contacts`,
      expect.objectContaining({ search: 'john', page: 2 }),
    );
  });

  it('show — calls GET /contacts/:uuid', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID, 'attributes');
    expect(mockHttp.get).toHaveBeenCalledWith(`/contacts/${TEST_UUID}`, { include: 'attributes' });
  });

  it('create — calls POST /accounts/:uuid/contacts', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'Alice' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/contacts`, { name: 'Alice' });
  });

  it('update — calls PUT /contacts/:uuid', async () => {
    vi.mocked(mockHttp.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Bob' });
    expect(mockHttp.put).toHaveBeenCalledWith(`/contacts/${TEST_UUID}`, { name: 'Bob' });
  });

  it('delete — calls DELETE /contacts/:uuid', async () => {
    vi.mocked(mockHttp.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(mockHttp.delete).toHaveBeenCalledWith(`/contacts/${TEST_UUID}`);
  });

  it('deleteMultiple — calls POST /accounts/:uuid/contacts/delete-multiples', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.deleteMultiple(TEST_ACCOUNT_UUID, { uuids: [TEST_UUID] });
    expect(mockHttp.post).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/contacts/delete-multiples`,
      { uuids: [TEST_UUID] },
    );
  });

  it('listMessages — calls GET /contacts/:uuid/messages', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.listMessages(TEST_UUID, { page: 1, order: '-created_at' });
    expect(mockHttp.get).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/messages`, expect.any(Object));
  });

  it('sendMessage — calls POST /contacts/:uuid/messages', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: {} }));
    await repo.sendMessage(TEST_UUID, { type: 'text', content: 'Hello' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/messages`, { type: 'text', content: 'Hello' });
  });

  it('sendMessageByPhone — calls POST /accounts/:accUuid/contacts/:uid/messages', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: {} }));
    await repo.sendMessageByPhone(TEST_ACCOUNT_UUID, '+5511999999999', { type: 'text', content: 'Hi' });
    expect(mockHttp.post).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/contacts/+5511999999999/messages`,
      expect.any(Object),
    );
  });

  it('listAttendances — calls GET /contacts/:uuid/attendances', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.listAttendances(TEST_UUID);
    expect(mockHttp.get).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/attendances`, undefined);
  });

  it('closeAttendance — calls POST /contacts/:uuid/close', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.closeAttendance(TEST_UUID, {});
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/close`, {});
  });

  it('forwardAttendance — calls POST /contacts/:uuid/forward', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.forwardAttendance(TEST_UUID, { user_uuid: TEST_UUID });
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/forward`, { user_uuid: TEST_UUID });
  });

  it('markAsRead — calls POST /contacts/:uuid/read', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.markAsRead(TEST_UUID);
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/read`);
  });

  it('markAsUnread — calls POST /contacts/:uuid/unread', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.markAsUnread(TEST_UUID);
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/unread`);
  });

  it('distribute — calls POST /contacts/:uuid/distribute', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.distribute(TEST_UUID, { team_uuid: TEST_UUID });
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/distribute`, { team_uuid: TEST_UUID });
  });

  it('addTag — calls POST /contacts/:uuid/tags', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.addTag(TEST_UUID, { tag_uuid: TEST_UUID });
    expect(mockHttp.post).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/tags`, { tag_uuid: TEST_UUID });
  });

  it('removeTag — calls DELETE /contacts/:uuid/tags', async () => {
    vi.mocked(mockHttp.delete).mockResolvedValue(ok({}));
    await repo.removeTag(TEST_UUID, { tag_uuid: TEST_UUID });
    expect(mockHttp.delete).toHaveBeenCalledWith(`/contacts/${TEST_UUID}/tags`);
  });

  it('importContacts — calls postFormData /accounts/:uuid/contacts/imports', async () => {
    vi.mocked(mockHttp.postFormData).mockResolvedValue(ok({}));
    const fd = new FormData();
    await repo.importContacts(TEST_ACCOUNT_UUID, fd);
    expect(mockHttp.postFormData).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/contacts/imports`,
      fd,
    );
  });
});
