import { z } from 'zod';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { successResponse, errorResponse, unknownErrorResponse } from '../../shared/utils/index.js';
import { uuidSchema } from '../../shared/validation/index.js';
import type { PoliUploadsRepository } from '../../infrastructure/repositories/index.js';
import type { AppConfig } from '../../infrastructure/config/env.config.js';

/**
 * Registers the upload MCP tool.
 * Accepts a file URL (fetches and uploads) or base64 content.
 */
export function registerUploadTools(
  server: McpServer,
  repo: PoliUploadsRepository,
  config: AppConfig,
): void {
  const resolveAccountUuid = (uuid?: string): string => uuid ?? config.poliAccountUuid;

  server.registerTool(
    'uploads_file',
    {
      description:
        'Upload a file to the Poli Digital platform. Provide either a file URL (the server will fetch and upload it) or base64 content with filename and MIME type.',
      inputSchema: z.object({
        account_uuid: uuidSchema
          .optional()
          .describe('Account UUID (uses POLI_ACCOUNT_UUID env var if not provided)'),
        file_url: z.string().url().optional().describe('URL of the file to fetch and upload'),
        file_base64: z.string().optional().describe('Base64-encoded file content'),
        filename: z
          .string()
          .optional()
          .describe('Original filename with extension (e.g., "document.pdf")'),
        mime_type: z
          .string()
          .optional()
          .describe('MIME type of the file (e.g., "application/pdf", "image/jpeg")'),
      }),
    },
    async (input) => {
      try {
        const accountUuid = resolveAccountUuid(input.account_uuid);
        const formData = new FormData();

        if (input.file_url) {
          const response = await fetch(input.file_url);
          if (!response.ok) {
            return {
              content: [
                {
                  type: 'text' as const,
                  text: JSON.stringify({
                    error: {
                      code: 'FETCH_ERROR',
                      message: `Failed to fetch file from URL: ${response.status} ${response.statusText}`,
                    },
                  }),
                },
              ],
              isError: true,
            };
          }
          const blob = await response.blob();
          const filename = input.filename ?? input.file_url.split('/').pop() ?? 'file';
          formData.append('file', blob, filename);
        } else if (input.file_base64 && input.filename && input.mime_type) {
          const binaryString = atob(input.file_base64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: input.mime_type });
          formData.append('file', blob, input.filename);
        } else {
          return {
            content: [
              {
                type: 'text' as const,
                text: JSON.stringify({
                  error: {
                    code: 'VALIDATION_ERROR',
                    message:
                      'Provide either file_url, or file_base64 + filename + mime_type',
                  },
                }),
              },
            ],
            isError: true,
          };
        }

        const result = await repo.upload(accountUuid, formData);
        if (result.isErr()) return errorResponse(result.error);
        return successResponse(result.value);
      } catch (error) {
        return unknownErrorResponse(error);
      }
    },
  );
}
