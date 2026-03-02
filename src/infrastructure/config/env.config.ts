import { ConfigurationError } from '../../shared/errors/index.js';

/**
 * Application configuration loaded from environment variables.
 */
export interface AppConfig {
  readonly poliApiToken: string;
  readonly poliAccountUuid: string;
  readonly poliBaseUrl: string;
}

/**
 * Loads and validates the application configuration from environment variables.
 * Throws ConfigurationError if required variables are missing.
 */
export function loadConfig(): AppConfig {
  const poliApiToken = process.env['POLI_API_TOKEN'];
  if (!poliApiToken) {
    throw new ConfigurationError(
      'POLI_API_TOKEN environment variable is required. ' +
        'Set it to your Poli Digital API bearer token.',
    );
  }

  const poliAccountUuid = process.env['POLI_ACCOUNT_UUID'];
  if (!poliAccountUuid) {
    throw new ConfigurationError(
      'POLI_ACCOUNT_UUID environment variable is required. ' +
        'Set it to your default Poli Digital account UUID.',
    );
  }

  const poliBaseUrl =
    process.env['POLI_BASE_URL'] ?? 'https://foundation-api.poli.digital/v3';

  return {
    poliApiToken,
    poliAccountUuid,
    poliBaseUrl,
  };
}
