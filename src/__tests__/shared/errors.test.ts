import { describe, it, expect } from 'vitest';
import {
  ValidationError,
  NotFoundError,
  AuthenticationError,
  HttpError,
  ConfigurationError,
  DomainError,
} from '../../shared/errors/index.js';

describe('ValidationError', () => {
  it('sets code to VALIDATION_ERROR', () => {
    const e = new ValidationError('bad input');
    expect(e.code).toBe('VALIDATION_ERROR');
    expect(e.message).toBe('bad input');
    expect(e.name).toBe('ValidationError');
  });

  it('stores optional field', () => {
    const e = new ValidationError('required', 'email');
    expect(e.field).toBe('email');
  });

  it('is an instance of Error', () => {
    expect(new ValidationError('x')).toBeInstanceOf(Error);
  });
});

describe('NotFoundError', () => {
  it('sets code to NOT_FOUND', () => {
    const e = new NotFoundError('Contact');
    expect(e.code).toBe('NOT_FOUND');
    expect(e.resource).toBe('Contact');
    expect(e.message).toBe('Contact not found');
  });

  it('includes identifier in message when provided', () => {
    const e = new NotFoundError('Contact', 'abc-123');
    expect(e.message).toBe("Contact with id 'abc-123' not found");
  });
});

describe('AuthenticationError', () => {
  it('uses default message', () => {
    const e = new AuthenticationError();
    expect(e.code).toBe('AUTHENTICATION_ERROR');
    expect(e.message).toBe('Authentication failed');
  });

  it('accepts custom message', () => {
    const e = new AuthenticationError('token expired');
    expect(e.message).toBe('token expired');
  });
});

describe('HttpError', () => {
  it('stores statusCode and responseBody', () => {
    const body = { error: 'not found' };
    const e = new HttpError(404, 'Not Found', body);
    expect(e.code).toBe('HTTP_ERROR');
    expect(e.statusCode).toBe(404);
    expect(e.responseBody).toEqual(body);
  });

  it('works without responseBody', () => {
    const e = new HttpError(500, 'Server Error');
    expect(e.responseBody).toBeUndefined();
  });
});

describe('ConfigurationError', () => {
  it('sets code to CONFIGURATION_ERROR', () => {
    const e = new ConfigurationError('missing env var');
    expect(e.code).toBe('CONFIGURATION_ERROR');
    expect(e.message).toBe('missing env var');
  });
});

describe('DomainError', () => {
  it('sets code to DOMAIN_ERROR', () => {
    const e = new DomainError('business rule violated');
    expect(e.code).toBe('DOMAIN_ERROR');
    expect(e.message).toBe('business rule violated');
  });
});
