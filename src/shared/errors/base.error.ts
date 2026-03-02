/**
 * Base class for all domain errors.
 * All custom errors in the application should extend this class.
 */
export abstract class BaseError extends Error {
  abstract readonly code: string;

  constructor(message: string) {
    super(message);
    this.name = this.constructor.name;
    // Maintains proper stack trace for where error was thrown (V8 only)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

/**
 * Represents a validation error in domain logic or input parsing.
 */
export class ValidationError extends BaseError {
  readonly code = 'VALIDATION_ERROR';
  readonly field?: string;

  constructor(message: string, field?: string) {
    super(message);
    this.field = field;
  }
}

/**
 * Represents a resource not found error.
 */
export class NotFoundError extends BaseError {
  readonly code = 'NOT_FOUND';
  readonly resource: string;

  constructor(resource: string, identifier?: string) {
    super(identifier ? `${resource} with id '${identifier}' not found` : `${resource} not found`);
    this.resource = resource;
  }
}

/**
 * Represents an authentication or authorization error.
 */
export class AuthenticationError extends BaseError {
  readonly code = 'AUTHENTICATION_ERROR';

  constructor(message = 'Authentication failed') {
    super(message);
  }
}

/**
 * Represents an HTTP error from external API calls.
 */
export class HttpError extends BaseError {
  readonly code = 'HTTP_ERROR';
  readonly statusCode: number;
  readonly responseBody?: unknown;

  constructor(statusCode: number, message: string, responseBody?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.responseBody = responseBody;
  }
}

/**
 * Represents a configuration error (missing env vars, invalid config).
 */
export class ConfigurationError extends BaseError {
  readonly code = 'CONFIGURATION_ERROR';

  constructor(message: string) {
    super(message);
  }
}

/**
 * Represents a generic domain error for business rule violations.
 */
export class DomainError extends BaseError {
  readonly code = 'DOMAIN_ERROR';

  constructor(message: string) {
    super(message);
  }
}
