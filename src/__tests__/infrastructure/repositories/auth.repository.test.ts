import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok } from 'neverthrow';
import { PoliAuthRepository } from '../../../infrastructure/repositories/auth.repository.js';
import type { HttpClient } from '../../../infrastructure/http/http-client.js';

const mockHttp = {
  get: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  delete: vi.fn(),
  postFormData: vi.fn(),
} as unknown as HttpClient;

describe('PoliAuthRepository', () => {
  let repo: PoliAuthRepository;

  beforeEach(() => {
    vi.clearAllMocks();
    repo = new PoliAuthRepository(mockHttp);
  });

  describe('login', () => {
    it('calls POST /auth/login with credentials', async () => {
      vi.mocked(mockHttp.post).mockResolvedValue(ok({ token: 'abc' }));
      await repo.login({ email: 'user@test.com', password: 'secret' });
      expect(mockHttp.post).toHaveBeenCalledWith('/auth/login', { email: 'user@test.com', password: 'secret' });
    });

    it('returns the token result', async () => {
      vi.mocked(mockHttp.post).mockResolvedValue(ok({ token: 'my-token' }));
      const result = await repo.login({ email: 'a@b.com', password: 'x' });
      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toEqual({ token: 'my-token' });
    });
  });

  describe('getMe', () => {
    it('calls GET /auth/get-me', async () => {
      vi.mocked(mockHttp.get).mockResolvedValue(ok({ id: '1', name: 'Alice', email: 'alice@test.com' }));
      await repo.getMe();
      expect(mockHttp.get).toHaveBeenCalledWith('/auth/get-me');
    });

    it('returns user data', async () => {
      const user = { id: '1', name: 'Alice', email: 'alice@test.com' };
      vi.mocked(mockHttp.get).mockResolvedValue(ok(user));
      const result = await repo.getMe();
      expect(result._unsafeUnwrap()).toEqual(user);
    });
  });

  describe('logout', () => {
    it('calls POST /auth/logout', async () => {
      vi.mocked(mockHttp.post).mockResolvedValue(ok({}));
      await repo.logout();
      expect(mockHttp.post).toHaveBeenCalledWith('/auth/logout');
    });
  });
});
