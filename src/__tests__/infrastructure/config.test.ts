import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { loadConfig } from '../../infrastructure/config/env.config.js';
import { ConfigurationError } from '../../shared/errors/index.js';

const REQUIRED_VARS = ['POLI_API_TOKEN', 'POLI_ACCOUNT_UUID'];

function setEnv(vars: Record<string, string | undefined>) {
  for (const [key, value] of Object.entries(vars)) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
}

describe('loadConfig', () => {
  const original: Record<string, string | undefined> = {};

  beforeEach(() => {
    for (const key of [...REQUIRED_VARS, 'POLI_BASE_URL']) {
      original[key] = process.env[key];
    }
  });

  afterEach(() => {
    setEnv(original);
  });

  it('loads valid config from env vars', () => {
    setEnv({
      POLI_API_TOKEN: 'my-token',
      POLI_ACCOUNT_UUID: 'acc-uuid',
      POLI_BASE_URL: 'https://custom.host/v3',
    });
    const config = loadConfig();
    expect(config.poliApiToken).toBe('my-token');
    expect(config.poliAccountUuid).toBe('acc-uuid');
    expect(config.poliBaseUrl).toBe('https://custom.host/v3');
  });

  it('uses default base URL when POLI_BASE_URL is not set', () => {
    setEnv({
      POLI_API_TOKEN: 'tok',
      POLI_ACCOUNT_UUID: 'acc',
      POLI_BASE_URL: undefined,
    });
    const config = loadConfig();
    expect(config.poliBaseUrl).toBe('https://foundation-api.poli.digital/v3');
  });

  it('throws ConfigurationError when POLI_API_TOKEN is missing', () => {
    setEnv({ POLI_API_TOKEN: undefined, POLI_ACCOUNT_UUID: 'acc' });
    expect(() => loadConfig()).toThrow(ConfigurationError);
    expect(() => loadConfig()).toThrow('POLI_API_TOKEN');
  });

  it('throws ConfigurationError when POLI_ACCOUNT_UUID is missing', () => {
    setEnv({ POLI_API_TOKEN: 'tok', POLI_ACCOUNT_UUID: undefined });
    expect(() => loadConfig()).toThrow(ConfigurationError);
    expect(() => loadConfig()).toThrow('POLI_ACCOUNT_UUID');
  });
});
