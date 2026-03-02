import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok } from 'neverthrow';
import { PoliAccountsRepository } from '../../../infrastructure/repositories/accounts.repository.js';
import type { HttpClient } from '../../../infrastructure/http/http-client.js';
import { TEST_UUID, TEST_ACCOUNT_UUID } from '../../helpers/results.js';

const mockHttp = {
  get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn(), postFormData: vi.fn(),
} as unknown as HttpClient;

describe('PoliAccountsRepository', () => {
  let repo: PoliAccountsRepository;
  beforeEach(() => { vi.clearAllMocks(); repo = new PoliAccountsRepository(mockHttp); });

  it('list — GET /accounts', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.list({ include: 'attributes' });
    expect(mockHttp.get).toHaveBeenCalledWith('/accounts', expect.any(Object));
  });

  it('show — GET /accounts/:uuid', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_ACCOUNT_UUID, 'attributes');
    expect(mockHttp.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}`, { include: 'attributes' });
  });

  it('create — POST /accounts', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: {} }));
    await repo.create({ name: 'NewAccount' });
    expect(mockHttp.post).toHaveBeenCalledWith('/accounts', { name: 'NewAccount' });
  });

  it('update — PUT /accounts/:uuid', async () => {
    vi.mocked(mockHttp.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_ACCOUNT_UUID, { name: 'Updated' });
    expect(mockHttp.put).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}`, { name: 'Updated' });
  });

  it('delete — DELETE /accounts/:uuid', async () => {
    vi.mocked(mockHttp.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_ACCOUNT_UUID);
    expect(mockHttp.delete).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}`);
  });

  it('changeSubscription — POST /accounts/:uuid/subscription', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.changeSubscription(TEST_ACCOUNT_UUID, { plan: 'pro' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/subscription`, { plan: 'pro' });
  });

  it('listChannels — GET /accounts/:uuid/account-channels', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.listChannels(TEST_ACCOUNT_UUID);
    expect(mockHttp.get).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/account-channels`, undefined);
  });

  it('showChannel — GET /account-channels/:uuid', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: {} }));
    await repo.showChannel(TEST_UUID, 'config');
    expect(mockHttp.get).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}`, { include: 'config' });
  });

  it('createChannel — POST /accounts/:uuid/account-channels', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: {} }));
    await repo.createChannel(TEST_ACCOUNT_UUID, { type: 'whatsapp' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/accounts/${TEST_ACCOUNT_UUID}/account-channels`, { type: 'whatsapp' });
  });

  it('updateChannel — PUT /account-channels/:uuid', async () => {
    vi.mocked(mockHttp.put).mockResolvedValue(ok({ data: {} }));
    await repo.updateChannel(TEST_UUID, { name: 'Updated' });
    expect(mockHttp.put).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}`, { name: 'Updated' });
  });

  it('configChannel — POST /account-channels/:uuid/config', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.configChannel(TEST_UUID, { key: 'value' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}/config`, { key: 'value' });
  });

  it('statusChannel — POST /account-channels/:uuid/status', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.statusChannel(TEST_UUID, { status: 'ACTIVE' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}/status`, { status: 'ACTIVE' });
  });

  it('integratorChannel — POST /account-channels/:uuid/integrator', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.integratorChannel(TEST_UUID, {});
    expect(mockHttp.post).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}/integrator`, {});
  });

  it('externalConnectionChannel — POST /account-channels/:uuid/external-connection', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.externalConnectionChannel(TEST_UUID, {});
    expect(mockHttp.post).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}/external-connection`, {});
  });

  it('displayOnWebchatChannel — POST /account-channels/:uuid/display-on-webchat', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.displayOnWebchatChannel(TEST_UUID, { display: true });
    expect(mockHttp.post).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}/display-on-webchat`, { display: true });
  });

  it('deleteChannel — DELETE /account-channels/:uuid', async () => {
    vi.mocked(mockHttp.delete).mockResolvedValue(ok({}));
    await repo.deleteChannel(TEST_UUID);
    expect(mockHttp.delete).toHaveBeenCalledWith(`/account-channels/${TEST_UUID}`);
  });
});
