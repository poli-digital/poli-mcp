import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok } from 'neverthrow';
import { PoliOrganizationsRepository } from '../../../infrastructure/repositories/organizations.repository.js';
import type { HttpClient } from '../../../infrastructure/http/http-client.js';
import { TEST_UUID } from '../../helpers/results.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  postFormData: vi.fn(),
} as unknown as HttpClient;

describe('PoliOrganizationsRepository', () => {
  let repo: PoliOrganizationsRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = new PoliOrganizationsRepository(mockHttp);
  });

  it('list — calls GET /organizations', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: [] }));
    await repo.list({ include: 'attributes' });
    expect(mockHttp.get).toHaveBeenCalledWith('/organizations', expect.objectContaining({ include: 'attributes' }));
  });

  it('show — calls GET /organizations/:uuid', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID, '*');
    expect(mockHttp.get).toHaveBeenCalledWith(`/organizations/${TEST_UUID}`, { include: '*' });
  });

  it('show — omits include param when not provided', async () => {
    vi.mocked(mockHttp.get).mockResolvedValue(ok({ data: {} }));
    await repo.show(TEST_UUID);
    expect(mockHttp.get).toHaveBeenCalledWith(`/organizations/${TEST_UUID}`, undefined);
  });

  it('create — calls POST /organizations', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({ data: { uuid: TEST_UUID } }));
    const body = { attributes: { name: 'Org' }, addresses: [] };
    await repo.create(body);
    expect(mockHttp.post).toHaveBeenCalledWith('/organizations', body);
  });

  it('update — calls PUT /organizations/:uuid', async () => {
    vi.mocked(mockHttp.put).mockResolvedValue(ok({ data: {} }));
    await repo.update(TEST_UUID, { attributes: { name: 'New' } });
    expect(mockHttp.put).toHaveBeenCalledWith(`/organizations/${TEST_UUID}`, expect.any(Object));
  });

  it('delete — calls DELETE /organizations/:uuid', async () => {
    vi.mocked(mockHttp.delete).mockResolvedValue(ok({}));
    await repo.delete(TEST_UUID);
    expect(mockHttp.delete).toHaveBeenCalledWith(`/organizations/${TEST_UUID}`);
  });

  it('changeSubscription — calls POST /organizations/:uuid/subscription', async () => {
    vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
    await repo.changeSubscription(TEST_UUID, { plan: 'pro' });
    expect(mockHttp.post).toHaveBeenCalledWith(`/organizations/${TEST_UUID}/subscription`, { plan: 'pro' });
  });
});
