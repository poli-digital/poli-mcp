import { describe, it, expect, vi, beforeEach } from 'vitest';
import { HttpClient } from '../../infrastructure/http/http-client.js';
import { HttpError } from '../../shared/errors/index.js';
import { mockConfig } from '../helpers/results.js';

function makeResponse(status: number, body: unknown, contentType = 'application/json') {
  const bodyText = typeof body === 'string' ? body : JSON.stringify(body);
  return {
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? 'OK' : 'Error',
    headers: { get: () => contentType },
    json: async () => (typeof body === 'string' ? JSON.parse(body) : body),
    text: async () => bodyText,
  } as unknown as Response;
}

describe('HttpClient', () => {
  let client: HttpClient;

  beforeEach(() => {
    client = new HttpClient(mockConfig);
    vi.restoreAllMocks();
  });

  describe('GET', () => {
    it('calls fetch with correct URL and Authorization header', async () => {
      const mockFetch = vi.fn().mockResolvedValue(makeResponse(200, { data: 'ok' }));
      vi.stubGlobal('fetch', mockFetch);

      await client.get('/contacts');

      const [url, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toBe('https://foundation-api.poli.digital/v3/contacts');
      expect((init.headers as Record<string, string>)['Authorization']).toBe('Bearer test-token');
    });

    it('appends query string when params are provided', async () => {
      const mockFetch = vi.fn().mockResolvedValue(makeResponse(200, {}));
      vi.stubGlobal('fetch', mockFetch);

      await client.get('/contacts', { page: 2, include: 'attributes' });

      const [url] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(url).toContain('page=2');
      expect(url).toContain('include=attributes');
    });

    it('returns Ok result with parsed JSON on success', async () => {
      const payload = { uuid: 'abc', name: 'Test' };
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeResponse(200, payload)));

      const result = await client.get<typeof payload>('/something');

      expect(result.isOk()).toBe(true);
      expect(result._unsafeUnwrap()).toEqual(payload);
    });

    it('returns Ok({}) for 204 No Content', async () => {
      vi.stubGlobal(
        'fetch',
        vi.fn().mockResolvedValue({ ok: true, status: 204, headers: { get: () => null }, text: async () => '' } as unknown as Response),
      );

      const result = await client.get('/logout');
      expect(result.isOk()).toBe(true);
    });

    it('returns Err(HttpError) for non-2xx responses', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeResponse(404, { message: 'not found' })));

      const result = await client.get('/missing');

      expect(result.isErr()).toBe(true);
      const error = result._unsafeUnwrapErr();
      expect(error).toBeInstanceOf(HttpError);
      expect(error.statusCode).toBe(404);
    });

    it('returns Err(HttpError) with status 0 on network error', async () => {
      vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network failure')));

      const result = await client.get('/any');

      expect(result.isErr()).toBe(true);
      expect(result._unsafeUnwrapErr().statusCode).toBe(0);
      expect(result._unsafeUnwrapErr().message).toContain('network failure');
    });
  });

  describe('POST', () => {
    it('sends JSON body with Content-Type header', async () => {
      const mockFetch = vi.fn().mockResolvedValue(makeResponse(201, { uuid: 'new' }));
      vi.stubGlobal('fetch', mockFetch);

      await client.post('/contacts', { name: 'John' });

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe('POST');
      expect((init.headers as Record<string, string>)['Content-Type']).toBe('application/json');
      expect(init.body).toBe(JSON.stringify({ name: 'John' }));
    });

    it('returns Ok result on success', async () => {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(makeResponse(201, { uuid: 'x' })));
      const result = await client.post('/contacts', {});
      expect(result.isOk()).toBe(true);
    });
  });

  describe('PUT', () => {
    it('sends PUT method', async () => {
      const mockFetch = vi.fn().mockResolvedValue(makeResponse(200, {}));
      vi.stubGlobal('fetch', mockFetch);

      await client.put('/contacts/uuid', { name: 'Updated' });

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe('PUT');
    });
  });

  describe('DELETE', () => {
    it('sends DELETE method without body', async () => {
      const mockFetch = vi.fn().mockResolvedValue({ ok: true, status: 204, headers: { get: () => null }, text: async () => '' } as unknown as Response);
      vi.stubGlobal('fetch', mockFetch);

      await client.delete('/contacts/uuid');

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe('DELETE');
      expect(init.body).toBeUndefined();
    });
  });

  describe('postFormData', () => {
    it('sends FormData without Content-Type header override', async () => {
      const mockFetch = vi.fn().mockResolvedValue(makeResponse(200, { uuid: 'f' }));
      vi.stubGlobal('fetch', mockFetch);

      const fd = new FormData();
      fd.append('file', new Blob(['data'], { type: 'text/plain' }), 'test.txt');
      await client.postFormData('/uploads', fd);

      const [, init] = mockFetch.mock.calls[0] as [string, RequestInit];
      expect(init.method).toBe('POST');
      expect((init.headers as Record<string, string>)['Content-Type']).toBeUndefined();
      expect(init.body).toBeInstanceOf(FormData);
    });
  });
});
