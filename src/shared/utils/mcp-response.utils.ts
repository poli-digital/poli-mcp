import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { BaseError } from '../errors/base.error.js';

/**
 * Creates a successful MCP tool response with JSON-formatted data.
 */
export function successResponse(data: unknown): CallToolResult {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(data, null, 2),
      },
    ],
  };
}

/**
 * Creates an error MCP tool response from a BaseError.
 */
export function errorResponse(error: BaseError): CallToolResult {
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            error: {
              code: error.code,
              message: error.message,
              name: error.name,
            },
          },
          null,
          2,
        ),
      },
    ],
    isError: true,
  };
}

/**
 * Creates an error MCP tool response from a plain Error or unknown value.
 */
export function unknownErrorResponse(error: unknown): CallToolResult {
  const message = error instanceof Error ? error.message : String(error);
  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify(
          {
            error: {
              code: 'UNKNOWN_ERROR',
              message,
            },
          },
          null,
          2,
        ),
      },
    ],
    isError: true,
  };
}
