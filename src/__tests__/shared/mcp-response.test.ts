import { describe, it, expect } from 'vitest';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/mcp-response.utils.js';
import { HttpError, ValidationError } from '../../shared/errors/index.js';

describe('successResponse', () => {
  it('returns content with JSON-formatted data', () => {
    const data = { uuid: 'abc', name: 'Test' };
    const result = successResponse(data);
    expect(result.content).toHaveLength(1);
    expect(result.content[0].type).toBe('text');
    expect(JSON.parse(result.content[0].text)).toEqual(data);
  });

  it('does not set isError', () => {
    const result = successResponse({});
    expect(result.isError).toBeUndefined();
  });

  it('handles null data', () => {
    const result = successResponse(null);
    expect(JSON.parse(result.content[0].text)).toBeNull();
  });

  it('handles array data', () => {
    const result = successResponse([1, 2, 3]);
    expect(JSON.parse(result.content[0].text)).toEqual([1, 2, 3]);
  });
});

describe('errorResponse', () => {
  it('sets isError to true', () => {
    const e = new HttpError(422, 'Unprocessable Entity');
    const result = errorResponse(e);
    expect(result.isError).toBe(true);
  });

  it('includes error code, message, and name', () => {
    const e = new ValidationError('bad field', 'email');
    const result = errorResponse(e);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error.code).toBe('VALIDATION_ERROR');
    expect(parsed.error.message).toBe('bad field');
    expect(parsed.error.name).toBe('ValidationError');
  });

  it('includes HttpError status details', () => {
    const e = new HttpError(404, 'Not found');
    const result = errorResponse(e);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error.code).toBe('HTTP_ERROR');
  });
});

describe('unknownErrorResponse', () => {
  it('sets isError to true', () => {
    const result = unknownErrorResponse(new Error('oops'));
    expect(result.isError).toBe(true);
  });

  it('extracts message from Error instances', () => {
    const result = unknownErrorResponse(new Error('something went wrong'));
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error.code).toBe('UNKNOWN_ERROR');
    expect(parsed.error.message).toBe('something went wrong');
  });

  it('converts non-Error values to string', () => {
    const result = unknownErrorResponse('raw string error');
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error.message).toBe('raw string error');
  });

  it('handles null', () => {
    const result = unknownErrorResponse(null);
    const parsed = JSON.parse(result.content[0].text);
    expect(parsed.error.message).toBe('null');
  });
});
