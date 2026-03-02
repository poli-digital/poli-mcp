import { loadConfig } from './infrastructure/config/env.config.js';
import { createServer } from './mcp/server.js';

/**
 * Entry point for the Poli Digital MCP server.
 * Loads configuration from environment variables and starts the server.
 */
async function main(): Promise<void> {
  try {
    const config = loadConfig();
    await createServer(config);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`[poli-mcp] Fatal error: ${message}\n`);
    process.exit(1);
  }
}

main();
