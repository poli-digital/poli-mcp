import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ok, err } from 'neverthrow';
import { registerAuthTools } from '../../../mcp/tools/auth.tools.js';
import type { PoliAuthRepository } from '../../../infrastructure/repositories/index.js';
import { HttpError } from '../../../shared/errors/index.js';
import { MockMcpServer, asMcpServer } from '../../helpers/mock-server.js';
import { parseContent } from '../../helpers/results.js';

function makeRepo(): PoliAuthRepository {
  return {
    login: vi.fn(),
    getMe: vi.fn(),
    logout: vi.fn(),
  } as unknown as PoliAuthRepository;
}

describe('registerAuthTools', () => {
  let server: MockMcpServer;
  let repo: PoliAuthRepository;

  beforeEach(() => {
    server = new MockMcpServer();
    repo = makeRepo();
    registerAuthTools(asMcpServer(server), repo);
  });

  it('registers auth_login, auth_get_me, auth_logout', () => {
    expect(server.isRegistered('auth_login', 'auth_get_me', 'auth_logout')).toBe(true);
  });

  describe('auth_login', () => {
    it('returns success with token on ok result', async () => {
      vi.mocked(repo.login).mockResolvedValue(ok({ token: 'abc' }));
      const result = await server.callTool('auth_login', { email: 'user@test.com', password: 'secret' });
      expect(result.isError).toBeUndefined();
      expect(parseContent(result)).toEqual({ token: 'abc' });
    });

    it('returns error response when repo returns err', async () => {
      vi.mocked(repo.login).mockResolvedValue(err(new HttpError(401, 'Unauthorized')));
      const result = await server.callTool('auth_login', { email: 'a@b.com', password: 'x' });
      expect(result.isError).toBe(true);
      expect(parseContent(result).error.code).toBe('HTTP_ERROR');
    });

    it('returns unknownErrorResponse on unexpected throw', async () => {
      vi.mocked(repo.login).mockRejectedValue(new Error('network crash'));
      const result = await server.callTool('auth_login', { email: 'a@b.com', password: 'x' });
      expect(result.isError).toBe(true);
      expect(parseContent(result).error.code).toBe('UNKNOWN_ERROR');
      expect(parseContent(result).error.message).toContain('network crash');
    });
  });

  describe('auth_get_me', () => {
    it('returns user data on success', async () => {
      const user = { id: '1', name: 'Alice', email: 'alice@test.com' };
      vi.mocked(repo.getMe).mockResolvedValue(ok(user));
      const result = await server.callTool('auth_get_me', {});
      expect(result.isError).toBeUndefined();
      expect(parseContent(result)).toEqual(user);
    });

    it('returns error on failure', async () => {
      vi.mocked(repo.getMe).mockResolvedValue(err(new HttpError(401, 'Unauthorized')));
      const result = await server.callTool('auth_get_me', {});
      expect(result.isError).toBe(true);
    });
  });

  describe('auth_logout', () => {
    it('returns success message on ok result', async () => {
      vi.mocked(repo.logout).mockResolvedValue(ok({}));
      const result = await server.callTool('auth_logout', {});
      expect(result.isError).toBeUndefined();
      expect(parseContent(result).message).toBe('Logged out successfully');
    });

    it('returns error on failure', async () => {
      vi.mocked(repo.logout).mockResolvedValue(err(new HttpError(500, 'Server Error')));
      const result = await server.callTool('auth_logout', {});
      expect(result.isError).toBe(true);
    });
  });
});
