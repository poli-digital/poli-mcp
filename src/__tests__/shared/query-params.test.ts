import { describe, it, expect } from 'vitest';
import { buildQueryString, buildListQueryParams } from '../../shared/utils/query-params.utils.js';

describe('buildQueryString', () => {
  it('returns empty string for empty object', () => {
    expect(buildQueryString({})).toBe('');
  });

  it('returns empty string when all values are undefined', () => {
    expect(buildQueryString({ a: undefined, b: undefined })).toBe('');
  });

  it('returns empty string when all values are empty strings', () => {
    expect(buildQueryString({ a: '', b: '' })).toBe('');
  });

  it('builds query string from a single param', () => {
    expect(buildQueryString({ page: 1 })).toBe('?page=1');
  });

  it('builds query string from multiple params', () => {
    const result = buildQueryString({ page: 2, per_page: 15 });
    expect(result).toBe('?page=2&per_page=15');
  });

  it('URL-encodes special characters in values', () => {
    const result = buildQueryString({ search: 'hello world' });
    expect(result).toBe('?search=hello%20world');
  });

  it('skips undefined values', () => {
    const result = buildQueryString({ page: 1, search: undefined });
    expect(result).toBe('?page=1');
  });

  it('includes boolean values', () => {
    const result = buildQueryString({ active: true });
    expect(result).toBe('?active=true');
  });
});

describe('buildListQueryParams', () => {
  it('returns empty object for empty input', () => {
    expect(buildListQueryParams({})).toEqual({});
  });

  it('maps page and per_page', () => {
    const result = buildListQueryParams({ page: 2, per_page: 50 });
    expect(result).toEqual({ page: 2, per_page: 50 });
  });

  it('maps search, order, include', () => {
    const result = buildListQueryParams({
      search: 'john',
      order: '-created_at',
      include: 'attributes',
    });
    expect(result).toEqual({ search: 'john', order: '-created_at', include: 'attributes' });
  });

  it('passes through extra dynamic params', () => {
    const result = buildListQueryParams({ status: 'OPEN', created_at: 'gt(2024-01-01)' });
    expect(result['status']).toBe('OPEN');
    expect(result['created_at']).toBe('gt(2024-01-01)');
  });

  it('ignores undefined extra params', () => {
    const result = buildListQueryParams({ status: undefined });
    expect(result['status']).toBeUndefined();
  });
});
