/**
 * Repository tests for: applications, users, campaigns, chats, tags,
 * attendances, teams, messages, templates, roles, uploads.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok } from 'neverthrow';
import type { HttpClient } from '../../../infrastructure/http/http-client.js';
import { PoliApplicationsRepository } from '../../../infrastructure/repositories/applications.repository.js';
import { PoliUsersRepository } from '../../../infrastructure/repositories/users.repository.js';
import { PoliCampaignsRepository } from '../../../infrastructure/repositories/campaigns.repository.js';
import { PoliChatsRepository } from '../../../infrastructure/repositories/chats.repository.js';
import { PoliTagsRepository } from '../../../infrastructure/repositories/tags.repository.js';
import { PoliAttendancesRepository } from '../../../infrastructure/repositories/attendances.repository.js';
import { PoliTeamsRepository } from '../../../infrastructure/repositories/teams.repository.js';
import { PoliMessagesRepository } from '../../../infrastructure/repositories/messages.repository.js';
import { PoliTemplatesRepository } from '../../../infrastructure/repositories/templates.repository.js';
import { PoliRolesRepository } from '../../../infrastructure/repositories/roles.repository.js';
import { PoliUploadsRepository } from '../../../infrastructure/repositories/uploads.repository.js';
import { TEST_UUID, TEST_ACCOUNT_UUID } from '../../helpers/results.js';

function makeHttp() {
  return {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
    postFormData: vi.fn(),
  } as unknown as HttpClient;
}

// ---------------------------------------------------------------------------
// Applications
// ---------------------------------------------------------------------------
describe('PoliApplicationsRepository', () => {
  let http: HttpClient;
  let repo: PoliApplicationsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliApplicationsRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/applications', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/applications`, undefined);
  });

  it('show — GET /applications/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/applications/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/applications', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'App' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/applications`, { name: 'App' });
  });

  it('update — PUT /applications/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/applications/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /applications/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/applications/${TEST_UUID}`);
  });

  it('changePublication — POST /applications/:uuid/publication', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.changePublication(TEST_UUID, { published: true });
    expect(http.post).toHaveBeenCalledWith(`/applications/${TEST_UUID}/publication`, { published: true });
  });

  it('changeStatus — POST /applications/:uuid/status', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.changeStatus(TEST_UUID, { status: 'ACTIVE' });
    expect(http.post).toHaveBeenCalledWith(`/applications/${TEST_UUID}/status`, { status: 'ACTIVE' });
  });

  it('subscribe — POST /applications/:uuid/subscribe', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.subscribe(TEST_UUID, {});
    expect(http.post).toHaveBeenCalledWith(`/applications/${TEST_UUID}/subscribe`, {});
  });

  it('unsubscribe — POST /applications/:uuid/unsubscribe', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.unsubscribe(TEST_UUID, {});
    expect(http.post).toHaveBeenCalledWith(`/applications/${TEST_UUID}/unsubscribe`, {});
  });

  it('listTokens — GET /applications/:uuid/tokens', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.listTokens(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/applications/${TEST_UUID}/tokens`, undefined);
  });

  it('createToken — POST /applications/:uuid/tokens', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.createToken(TEST_UUID, { name: 'tok' });
    expect(http.post).toHaveBeenCalledWith(`/applications/${TEST_UUID}/tokens`, { name: 'tok' });
  });

  it('deleteToken — DELETE /tokens/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.deleteToken(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/tokens/${TEST_UUID}`);
  });

  it('deleteAllTokens — DELETE /applications/:uuid/tokens/delete-all', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.deleteAllTokens(TEST_UUID, 'App Name');
    expect(http.delete).toHaveBeenCalledWith(
      `/applications/${TEST_UUID}/tokens/delete-all`,
      { confirmation: 'App Name' },
    );
  });

  it('createWebhook — POST /applications/:uuid/webhooks', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.createWebhook(TEST_UUID, { url: 'https://hook.io', subscriptions: ['message.sent'] });
    expect(http.post).toHaveBeenCalledWith(
      `/applications/${TEST_UUID}/webhooks`,
      { url: 'https://hook.io', subscriptions: ['message.sent'] },
    );
  });

  it('deleteWebhook — DELETE /webhooks/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.deleteWebhook(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/webhooks/${TEST_UUID}`);
  });
});

// ---------------------------------------------------------------------------
// Users
// ---------------------------------------------------------------------------
describe('PoliUsersRepository', () => {
  let http: HttpClient;
  let repo: PoliUsersRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliUsersRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/users', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/users`, undefined);
  });

  it('show — GET /users/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID, 'attributes');
    expect(http.get).toHaveBeenCalledWith(`/users/${TEST_UUID}`, { include: 'attributes' });
  });

  it('create — POST /accounts/:uuid/users', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'Bob' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/users`, { name: 'Bob' });
  });

  it('update — PUT /users/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/users/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /users/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/users/${TEST_UUID}`);
  });

  it('changeServiceStatus — POST /users/:uuid/service', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.changeServiceStatus(TEST_UUID, { status: 'online' });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/service`, { status: 'online' });
  });

  it('getActiveAccount — GET /users/:uuid/active-account', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({}));
    await repo.getActiveAccount(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/users/${TEST_UUID}/active-account`);
  });

  it('changeActiveAccount — POST /users/:uuid/active-account', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.changeActiveAccount(TEST_UUID, { account_uuid: TEST_ACCOUNT_UUID });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/active-account`, { account_uuid: TEST_ACCOUNT_UUID });
  });

  it('attachRole — POST /users/:uuid/attach-role', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.attachRole(TEST_UUID, { role_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/attach-role`, { role_uuid: TEST_UUID });
  });

  it('detachRole — POST /users/:uuid/detach-role', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.detachRole(TEST_UUID, { role_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/detach-role`, { role_uuid: TEST_UUID });
  });

  it('addTeam — POST /users/:uuid/add-team', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.addTeam(TEST_UUID, { team_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/add-team`, { team_uuid: TEST_UUID });
  });

  it('removeTeam — POST /users/:uuid/remove-team', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.removeTeam(TEST_UUID, { team_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/users/${TEST_UUID}/remove-team`, { team_uuid: TEST_UUID });
  });
});

// ---------------------------------------------------------------------------
// Campaigns
// ---------------------------------------------------------------------------
describe('PoliCampaignsRepository', () => {
  let http: HttpClient;
  let repo: PoliCampaignsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliCampaignsRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/campaigns', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/campaigns`, undefined);
  });

  it('show — GET /campaigns/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/campaigns/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/campaigns', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'Campaign' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/campaigns`, { name: 'Campaign' });
  });

  it('update — PUT /campaigns/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/campaigns/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /campaigns/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/campaigns/${TEST_UUID}`);
  });
});

// ---------------------------------------------------------------------------
// Chats
// ---------------------------------------------------------------------------
describe('PoliChatsRepository', () => {
  let http: HttpClient;
  let repo: PoliChatsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliChatsRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/chats', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID, { status: 'OPEN', page: 1 });
    expect(http.get).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/chats`,
      expect.objectContaining({ status: 'OPEN', page: 1 }),
    );
  });

  it('list — without params', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/chats`, undefined);
  });
});

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------
describe('PoliTagsRepository', () => {
  let http: HttpClient;
  let repo: PoliTagsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliTagsRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/tags', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID, { category: 'IMPORTED' });
    expect(http.get).toHaveBeenCalledWith(
      `/accounts/${TEST_ACCOUNT_UUID}/tags`,
      expect.objectContaining({ category: 'IMPORTED' }),
    );
  });

  it('show — GET /tags/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/tags/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/tags', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'Tag1' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/tags`, { name: 'Tag1' });
  });

  it('update — PUT /tags/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/tags/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /tags/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/tags/${TEST_UUID}`);
  });
});

// ---------------------------------------------------------------------------
// Attendances
// ---------------------------------------------------------------------------
describe('PoliAttendancesRepository', () => {
  let http: HttpClient;
  let repo: PoliAttendancesRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliAttendancesRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/attendances', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/attendances`, undefined);
  });

  it('show — GET /attendances/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/attendances/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/attendances', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { contact_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/attendances`, { contact_uuid: TEST_UUID });
  });

  it('changeStatus — POST /attendances/:uuid/status', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.changeStatus(TEST_UUID, { status: 'CLOSED' });
    expect(http.post).toHaveBeenCalledWith(`/attendances/${TEST_UUID}/status`, { status: 'CLOSED' });
  });

  it('addParticipant — POST /attendances/:uuid/participants', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({}));
    await repo.addParticipant(TEST_UUID, { user_uuid: TEST_UUID });
    expect(http.post).toHaveBeenCalledWith(`/attendances/${TEST_UUID}/participants`, { user_uuid: TEST_UUID });
  });
});

// ---------------------------------------------------------------------------
// Teams
// ---------------------------------------------------------------------------
describe('PoliTeamsRepository', () => {
  let http: HttpClient;
  let repo: PoliTeamsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliTeamsRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/teams', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/teams`, undefined);
  });

  it('show — GET /teams/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/teams/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/teams', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'Team A' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/teams`, { name: 'Team A' });
  });

  it('update — PUT /teams/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/teams/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /teams/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/teams/${TEST_UUID}`);
  });
});

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------
describe('PoliMessagesRepository', () => {
  let http: HttpClient;
  let repo: PoliMessagesRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliMessagesRepository(http); vi.clearAllMocks(); });

  it('show — GET /messages/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/messages/${TEST_UUID}`, undefined);
  });

  it('list — GET /accounts/:uuid/messages', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/messages`, undefined);
  });

  it('update — PUT /messages/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { content: 'edited' });
    expect(http.put).toHaveBeenCalledWith(`/messages/${TEST_UUID}`, { content: 'edited' });
  });

  it('delete — DELETE /messages/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/messages/${TEST_UUID}`);
  });

  it('send — POST /accounts/:uuid/messages', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.send(TEST_ACCOUNT_UUID, { type: 'text', content: 'Hello' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/messages`, { type: 'text', content: 'Hello' });
  });
});

// ---------------------------------------------------------------------------
// Templates
// ---------------------------------------------------------------------------
describe('PoliTemplatesRepository', () => {
  let http: HttpClient;
  let repo: PoliTemplatesRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliTemplatesRepository(http); vi.clearAllMocks(); });

  it('list — GET /accounts/:uuid/templates', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list(TEST_ACCOUNT_UUID);
    expect(http.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/templates`, undefined);
  });

  it('show — GET /templates/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/templates/${TEST_UUID}`, undefined);
  });

  it('create — POST /accounts/:uuid/templates', async () => {
    vi.mocked(http.post).mockResolvedValue(ok({ data: {} }));
    await repo.create(TEST_ACCOUNT_UUID, { name: 'tmpl' });
    expect(http.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/templates`, { name: 'tmpl' });
  });

  it('update — PUT /templates/:uuid', async () => {
    vi.mocked(http.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { name: 'Updated' });
    expect(http.put).toHaveBeenCalledWith(`/templates/${TEST_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /templates/:uuid', async () => {
    vi.mocked(http.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(http.delete).toHaveBeenCalledWith(`/templates/${TEST_UUID}`);
  });
});

// ---------------------------------------------------------------------------
// Roles & Permissions
// ---------------------------------------------------------------------------
describe('PoliRolesRepository', () => {
  let http: HttpClient;
  let repo: PoliRolesRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliRolesRepository(http); vi.clearAllMocks(); });

  it('list — GET /roles', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.list();
    expect(http.get).toHaveBeenCalledWith('/roles', undefined);
  });

  it('show — GET /roles/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID, '*');
    expect(http.get).toHaveBeenCalledWith(`/roles/${TEST_UUID}`, { include: '*' });
  });

  it('listPermissions — GET /permissions', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: [] }));
    await repo.listPermissions();
    expect(http.get).toHaveBeenCalledWith('/permissions', undefined);
  });

  it('showPermission — GET /permissions/:uuid', async () => {
    vi.mocked(http.get).mockResolvedValue(ok({ data: {} }));
    await repo.showPermission(TEST_UUID);
    expect(http.get).toHaveBeenCalledWith(`/permissions/${TEST_UUID}`, undefined);
  });
});

// ---------------------------------------------------------------------------
// Uploads
// ---------------------------------------------------------------------------
describe('PoliUploadsRepository', () => {
  let http: HttpClient;
  let repo: PoliUploadsRepository;
  beforeEach(() => { http = makeHttp(); repo = new PoliUploadsRepository(http); vi.clearAllMocks(); });

  it('upload — calls postFormData /accounts/:uuid/uploads', async () => {
    vi.mocked(http.postFormData).mockResolvedValue(ok({ uuid: 'file-uuid', url: 'https://cdn.test/file.jpg' }));
    const fd = new FormData();
    const result = await repo.upload(TEST_ACCOUNT_UUID, fd);
    expect(http.postFormData).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/uploads`, fd);
    expect(result.isOk()).toBe(true);
  });
});
