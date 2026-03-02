/**
 * MCP tool tests for: organizations, accounts, applications, users,
 * campaigns, chats, tags, attendances, teams, messages, templates, roles, uploads.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok, err } from 'neverthrow';
import { HttpError } from '../../../shared/errors/index.js';
import { MockMcpServer, asMcpServer } from '../../helpers/mock-server.js';
import { mockConfig, TEST_UUID, TEST_ACCOUNT_UUID, parseContent } from '../../helpers/results.js';

import { registerOrganizationTools } from '../../../mcp/tools/organizations.tools.js';
import { registerAccountTools } from '../../../mcp/tools/accounts.tools.js';
import { registerApplicationTools } from '../../../mcp/tools/applications.tools.js';
import { registerUserTools } from '../../../mcp/tools/users.tools.js';
import { registerCampaignTools } from '../../../mcp/tools/campaigns.tools.js';
import { registerChatTools } from '../../../mcp/tools/chats.tools.js';
import { registerTagTools } from '../../../mcp/tools/tags.tools.js';
import { registerAttendanceTools } from '../../../mcp/tools/attendances.tools.js';
import { registerTeamTools } from '../../../mcp/tools/teams.tools.js';
import { registerMessageTools } from '../../../mcp/tools/messages.tools.js';
import { registerTemplateTools } from '../../../mcp/tools/templates.tools.js';
import { registerRoleTools } from '../../../mcp/tools/roles.tools.js';
import { registerUploadTools } from '../../../mcp/tools/uploads.tools.js';

import type { PoliOrganizationsRepository } from '../../../infrastructure/repositories/organizations.repository.js';
import type { PoliAccountsRepository } from '../../../infrastructure/repositories/accounts.repository.js';
import type { PoliApplicationsRepository } from '../../../infrastructure/repositories/applications.repository.js';
import type { PoliUsersRepository } from '../../../infrastructure/repositories/users.repository.js';
import type { PoliCampaignsRepository } from '../../../infrastructure/repositories/campaigns.repository.js';
import type { PoliChatsRepository } from '../../../infrastructure/repositories/chats.repository.js';
import type { PoliTagsRepository } from '../../../infrastructure/repositories/tags.repository.js';
import type { PoliAttendancesRepository } from '../../../infrastructure/repositories/attendances.repository.js';
import type { PoliTeamsRepository } from '../../../infrastructure/repositories/teams.repository.js';
import type { PoliMessagesRepository } from '../../../infrastructure/repositories/messages.repository.js';
import type { PoliTemplatesRepository } from '../../../infrastructure/repositories/templates.repository.js';
import type { PoliRolesRepository } from '../../../infrastructure/repositories/roles.repository.js';
import type { PoliUploadsRepository } from '../../../infrastructure/repositories/uploads.repository.js';

// ─── helpers ────────────────────────────────────────────────────────────────

function allMethods<T>(methods: string[]): T {
  const obj: Record<string, ReturnType<typeof vi.fn>> = {};
  for (const m of methods) obj[m] = vi.fn();
  return obj as unknown as T;
}

// ─── Organizations ────────────────────────────────────────────────────────────

describe('registerOrganizationTools', () => {
  let server: MockMcpServer;
  let repo: PoliOrganizationsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'update', 'delete', 'changeSubscription']);
    registerOrganizationTools(asMcpServer(server), repo);
  });

  it('registers 6 organization tools', () => {
    expect(server.isRegistered(
      'organizations_list', 'organizations_show', 'organizations_create',
      'organizations_update', 'organizations_delete', 'organizations_change_subscription',
    )).toBe(true);
  });

  it('organizations_list — success', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    const result = await server.callTool('organizations_list', {});
    expect(result.isError).toBeUndefined();
  });

  it('organizations_show — success', async () => {
    vi.mocked(repo.show).mockResolvedValue(ok({ data: { uuid: TEST_UUID } }));
    const result = await server.callTool('organizations_show', { uuid: TEST_UUID });
    expect(parseContent(result).data.uuid).toBe(TEST_UUID);
  });

  it('organizations_create — success', async () => {
    vi.mocked(repo.create).mockResolvedValue(ok({ data: { uuid: TEST_UUID } }));
    const result = await server.callTool('organizations_create', { name: 'Org' });
    expect(result.isError).toBeUndefined();
  });

  it('organizations_update — error path', async () => {
    vi.mocked(repo.update).mockResolvedValue(err(new HttpError(422, 'Unprocessable')));
    const result = await server.callTool('organizations_update', { uuid: TEST_UUID });
    expect(result.isError).toBe(true);
  });

  it('organizations_delete — success message', async () => {
    vi.mocked(repo.delete).mockResolvedValue(ok({}));
    const result = await server.callTool('organizations_delete', { uuid: TEST_UUID });
    expect(result.isError).toBeUndefined();
    expect(parseContent(result).message).toContain('deleted');
  });
});

// ─── Accounts ────────────────────────────────────────────────────────────────

describe('registerAccountTools', () => {
  let server: MockMcpServer;
  let repo: PoliAccountsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods([
      'list', 'show', 'create', 'update', 'delete', 'changeSubscription',
      'listChannels', 'showChannel', 'createChannel', 'updateChannel',
      'configChannel', 'statusChannel', 'integratorChannel',
      'externalConnectionChannel', 'displayOnWebchatChannel', 'deleteChannel',
    ]);
    registerAccountTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers account and account-channel tools', () => {
    expect(server.isRegistered('accounts_list', 'accounts_show', 'accounts_create')).toBe(true);
    expect(server.isRegistered('account_channels_list', 'account_channels_show')).toBe(true);
  });

  it('accounts_list — uses config account uuid', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    await server.callTool('accounts_list', {});
    expect(repo.list).toHaveBeenCalled();
  });

  it('accounts_delete — success', async () => {
    vi.mocked(repo.delete).mockResolvedValue(ok({}));
    const result = await server.callTool('accounts_delete', { uuid: TEST_ACCOUNT_UUID });
    expect(result.isError).toBeUndefined();
  });

  it('account_channels_create — uses config account uuid by default', async () => {
    vi.mocked(repo.createChannel).mockResolvedValue(ok({ data: {} }));
    await server.callTool('account_channels_create', { type: 'whatsapp' });
    expect(repo.createChannel).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });

  it('account_channels_delete — success', async () => {
    vi.mocked(repo.deleteChannel).mockResolvedValue(ok({}));
    const result = await server.callTool('account_channels_delete', { uuid: TEST_UUID });
    expect(result.isError).toBeUndefined();
  });

  it('returns unknownErrorResponse on unexpected throw', async () => {
    vi.mocked(repo.list).mockRejectedValue(new Error('boom'));
    const result = await server.callTool('accounts_list', {});
    expect(result.isError).toBe(true);
    expect(parseContent(result).error.code).toBe('UNKNOWN_ERROR');
  });
});

// ─── Applications ────────────────────────────────────────────────────────────

describe('registerApplicationTools', () => {
  let server: MockMcpServer;
  let repo: PoliApplicationsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods([
      'list', 'show', 'create', 'update', 'delete',
      'changePublication', 'changeStatus', 'subscribe', 'unsubscribe',
      'listTokens', 'showToken', 'createToken', 'updateToken', 'deleteToken', 'deleteAllTokens',
      'listWebhooks', 'showWebhook', 'createWebhook', 'updateWebhook', 'deleteWebhook',
    ]);
    registerApplicationTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers application, token, and webhook tools', () => {
    expect(server.isRegistered('applications_list', 'applications_create')).toBe(true);
    expect(server.isRegistered('applications_tokens_list', 'applications_tokens_create')).toBe(true);
    expect(server.isRegistered('applications_webhooks_list', 'applications_webhooks_create')).toBe(true);
  });

  it('applications_list — uses config account uuid', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    await server.callTool('applications_list', {});
    expect(repo.list).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });

  it('applications_webhooks_create — passes url and subscriptions', async () => {
    vi.mocked(repo.createWebhook).mockResolvedValue(ok({ data: {} }));
    await server.callTool('applications_webhooks_create', {
      app_uuid: TEST_UUID,
      url: 'https://hook.io/events',
      subscriptions: ['message.sent'],
    });
    expect(repo.createWebhook).toHaveBeenCalledWith(
      TEST_UUID,
      expect.objectContaining({ url: 'https://hook.io/events', subscriptions: ['message.sent'] }),
    );
  });

  it('applications_tokens_delete_all — passes confirmation', async () => {
    vi.mocked(repo.deleteAllTokens).mockResolvedValue(ok({}));
    await server.callTool('applications_tokens_delete_all', {
      app_uuid: TEST_UUID,
      confirmation: 'My App',
    });
    expect(repo.deleteAllTokens).toHaveBeenCalledWith(TEST_UUID, 'My App');
  });
});

// ─── Users ────────────────────────────────────────────────────────────────────

describe('registerUserTools', () => {
  let server: MockMcpServer;
  let repo: PoliUsersRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods([
      'list', 'show', 'create', 'update', 'delete',
      'changeServiceStatus', 'getActiveAccount', 'changeActiveAccount',
      'addAccountChannel', 'removeAccountChannel',
      'attachRole', 'detachRole', 'addTeam', 'removeTeam',
    ]);
    registerUserTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers all user tools', () => {
    expect(server.isRegistered(
      'users_list', 'users_show', 'users_create', 'users_update', 'users_delete',
      'users_change_service_status', 'users_attach_role', 'users_detach_role',
      'users_add_team', 'users_remove_team',
    )).toBe(true);
  });

  it('users_list — success', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    const result = await server.callTool('users_list', {});
    expect(result.isError).toBeUndefined();
  });

  it('users_attach_role — calls repo correctly', async () => {
    vi.mocked(repo.attachRole).mockResolvedValue(ok({}));
    await server.callTool('users_attach_role', { uuid: TEST_UUID, role_uuid: TEST_UUID });
    expect(repo.attachRole).toHaveBeenCalledWith(TEST_UUID, expect.objectContaining({ role_uuid: TEST_UUID }));
  });

  it('users_delete — returns success message', async () => {
    vi.mocked(repo.delete).mockResolvedValue(ok({}));
    const result = await server.callTool('users_delete', { uuid: TEST_UUID });
    expect(result.isError).toBeUndefined();
  });

  it('returns errorResponse on repo error', async () => {
    vi.mocked(repo.show).mockResolvedValue(err(new HttpError(404, 'Not Found')));
    const result = await server.callTool('users_show', { uuid: TEST_UUID });
    expect(result.isError).toBe(true);
    expect(parseContent(result).error.code).toBe('HTTP_ERROR');
  });
});

// ─── Campaigns ───────────────────────────────────────────────────────────────

describe('registerCampaignTools', () => {
  let server: MockMcpServer;
  let repo: PoliCampaignsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'update', 'delete']);
    registerCampaignTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 campaign tools', () => {
    expect(server.isRegistered(
      'campaigns_list', 'campaigns_show', 'campaigns_create',
      'campaigns_update', 'campaigns_delete',
    )).toBe(true);
  });

  it('campaigns_create — uses config account uuid', async () => {
    vi.mocked(repo.create).mockResolvedValue(ok({ data: {} }));
    await server.callTool('campaigns_create', { name: 'Summer Sale' });
    expect(repo.create).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });

  it('campaigns_show — success', async () => {
    vi.mocked(repo.show).mockResolvedValue(ok({ data: { uuid: TEST_UUID } }));
    const result = await server.callTool('campaigns_show', { uuid: TEST_UUID });
    expect(parseContent(result).data.uuid).toBe(TEST_UUID);
  });
});

// ─── Chats ───────────────────────────────────────────────────────────────────

describe('registerChatTools', () => {
  let server: MockMcpServer;
  let repo: PoliChatsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list']);
    registerChatTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers chats_list', () => {
    expect(server.isRegistered('chats_list')).toBe(true);
  });

  it('chats_list — passes filters to repo', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    await server.callTool('chats_list', { status: 'OPEN', read_status: 'UNREAD' });
    expect(repo.list).toHaveBeenCalledWith(
      TEST_ACCOUNT_UUID,
      expect.objectContaining({ status: 'OPEN', read_status: 'UNREAD' }),
    );
  });
});

// ─── Tags ────────────────────────────────────────────────────────────────────

describe('registerTagTools', () => {
  let server: MockMcpServer;
  let repo: PoliTagsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'update', 'delete']);
    registerTagTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 tag tools', () => {
    expect(server.isRegistered('tags_list', 'tags_show', 'tags_create', 'tags_update', 'tags_delete')).toBe(true);
  });

  it('tags_list — uses config account uuid', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    await server.callTool('tags_list', {});
    expect(repo.list).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });

  it('tags_create — passes body to repo', async () => {
    vi.mocked(repo.create).mockResolvedValue(ok({ data: {} }));
    await server.callTool('tags_create', { name: 'VIP', color: '#FF0000' });
    expect(repo.create).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.objectContaining({ name: 'VIP' }));
  });
});

// ─── Attendances ─────────────────────────────────────────────────────────────

describe('registerAttendanceTools', () => {
  let server: MockMcpServer;
  let repo: PoliAttendancesRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'changeStatus', 'addParticipant']);
    registerAttendanceTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 attendance tools', () => {
    expect(server.isRegistered(
      'attendances_list', 'attendances_show', 'attendances_create',
      'attendances_change_status', 'attendances_add_participant',
    )).toBe(true);
  });

  it('attendances_change_status — calls repo correctly', async () => {
    vi.mocked(repo.changeStatus).mockResolvedValue(ok({}));
    await server.callTool('attendances_change_status', { uuid: TEST_UUID, status: 'CLOSED' });
    expect(repo.changeStatus).toHaveBeenCalledWith(TEST_UUID, expect.objectContaining({ status: 'CLOSED' }));
  });

  it('attendances_add_participant — calls repo correctly', async () => {
    vi.mocked(repo.addParticipant).mockResolvedValue(ok({}));
    await server.callTool('attendances_add_participant', { uuid: TEST_UUID, user_uuid: TEST_UUID });
    expect(repo.addParticipant).toHaveBeenCalledWith(TEST_UUID, expect.objectContaining({ user_uuid: TEST_UUID }));
  });
});

// ─── Teams ───────────────────────────────────────────────────────────────────

describe('registerTeamTools', () => {
  let server: MockMcpServer;
  let repo: PoliTeamsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'update', 'delete']);
    registerTeamTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 team tools', () => {
    expect(server.isRegistered('teams_list', 'teams_show', 'teams_create', 'teams_update', 'teams_delete')).toBe(true);
  });

  it('teams_create — uses config account uuid', async () => {
    vi.mocked(repo.create).mockResolvedValue(ok({ data: {} }));
    await server.callTool('teams_create', { name: 'Support' });
    expect(repo.create).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });
});

// ─── Messages ────────────────────────────────────────────────────────────────

describe('registerMessageTools', () => {
  let server: MockMcpServer;
  let repo: PoliMessagesRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['show', 'list', 'update', 'delete', 'send']);
    registerMessageTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 message tools', () => {
    expect(server.isRegistered('messages_show', 'messages_list', 'messages_send', 'messages_update', 'messages_delete')).toBe(true);
  });

  it('messages_send — uses config account uuid', async () => {
    vi.mocked(repo.send).mockResolvedValue(ok({ data: {} }));
    await server.callTool('messages_send', { type: 'text', content: 'Hello' });
    expect(repo.send).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });

  it('messages_delete — returns success message', async () => {
    vi.mocked(repo.delete).mockResolvedValue(ok({}));
    const result = await server.callTool('messages_delete', { uuid: TEST_UUID });
    expect(result.isError).toBeUndefined();
    expect(parseContent(result).message).toContain('deleted');
  });
});

// ─── Templates ───────────────────────────────────────────────────────────────

describe('registerTemplateTools', () => {
  let server: MockMcpServer;
  let repo: PoliTemplatesRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'create', 'update', 'delete']);
    registerTemplateTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers 5 template tools', () => {
    expect(server.isRegistered('templates_list', 'templates_show', 'templates_create', 'templates_update', 'templates_delete')).toBe(true);
  });

  it('templates_create — uses config account uuid', async () => {
    vi.mocked(repo.create).mockResolvedValue(ok({ data: {} }));
    await server.callTool('templates_create', { name: 'Welcome' });
    expect(repo.create).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(Object));
  });
});

// ─── Roles & Permissions ─────────────────────────────────────────────────────

describe('registerRoleTools', () => {
  let server: MockMcpServer;
  let repo: PoliRolesRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['list', 'show', 'listPermissions', 'showPermission']);
    registerRoleTools(asMcpServer(server), repo);
  });

  it('registers role and permission tools', () => {
    expect(server.isRegistered('roles_list', 'roles_show', 'permissions_list', 'permissions_show')).toBe(true);
  });

  it('roles_list — success', async () => {
    vi.mocked(repo.list).mockResolvedValue(ok({ data: [] }));
    const result = await server.callTool('roles_list', {});
    expect(result.isError).toBeUndefined();
  });

  it('permissions_show — calls repo with uuid', async () => {
    vi.mocked(repo.showPermission).mockResolvedValue(ok({ data: {} }));
    await server.callTool('permissions_show', { uuid: TEST_UUID });
    expect(repo.showPermission).toHaveBeenCalledWith(TEST_UUID, undefined);
  });
});

// ─── Uploads ─────────────────────────────────────────────────────────────────

describe('registerUploadTools', () => {
  let server: MockMcpServer;
  let repo: PoliUploadsRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = allMethods(['upload']);
    registerUploadTools(asMcpServer(server), repo, mockConfig);
  });

  it('registers uploads_file', () => {
    expect(server.isRegistered('uploads_file')).toBe(true);
  });

  it('uploads_file via URL — calls repo.upload with FormData', async () => {
    vi.mocked(repo.upload).mockResolvedValue(ok({ uuid: 'file-uuid', url: 'https://cdn.test/img.png' }));

    // Mock global fetch to return image bytes
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      blob: async () => new Blob(['data'], { type: 'image/png' }),
    }));

    const result = await server.callTool('uploads_file', {
      account_uuid: TEST_ACCOUNT_UUID,
      file_url: 'https://example.com/image.png',
      filename: 'image.png',
    });

    expect(repo.upload).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(FormData));
    expect(result.isError).toBeUndefined();
    vi.unstubAllGlobals();
  });

  it('uploads_file via base64 — calls repo.upload with FormData', async () => {
    vi.mocked(repo.upload).mockResolvedValue(ok({ uuid: 'file-uuid' }));

    const result = await server.callTool('uploads_file', {
      account_uuid: TEST_ACCOUNT_UUID,
      file_base64: 'aGVsbG8=',
      filename: 'hello.txt',
      mime_type: 'text/plain',
    });

    expect(repo.upload).toHaveBeenCalledWith(TEST_ACCOUNT_UUID, expect.any(FormData));
    expect(result.isError).toBeUndefined();
  });

  it('returns error response on upload failure', async () => {
    vi.mocked(repo.upload).mockResolvedValue(err(new HttpError(413, 'Payload Too Large')));

    const result = await server.callTool('uploads_file', {
      account_uuid: TEST_ACCOUNT_UUID,
      file_base64: 'aGVsbG8=',
      filename: 'hello.txt',
      mime_type: 'text/plain',
    });

    expect(result.isError).toBe(true);
    expect(parseContent(result).error.code).toBe('HTTP_ERROR');
  });
});
