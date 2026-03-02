import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';

type ToolHandler = (input: Record<string, unknown>) => Promise<CallToolResult>;

/**
 * Minimal McpServer mock that captures registered tools and allows invoking them directly.
 */
export class MockMcpServer {
  private readonly tools = new Map<string, ToolHandler>();

  registerTool(name: string, _definition: unknown, handler: ToolHandler): void {
    this.tools.set(name, handler);
  }

  async callTool(name: string, input: Record<string, unknown> = {}): Promise<CallToolResult> {
    const handler = this.tools.get(name);
    if (!handler) throw new Error(`Tool "${name}" is not registered`);
    return handler(input);
  }

  isRegistered(...names: string[]): boolean {
    return names.every((n) => this.tools.has(n));
  }

  registeredNames(): string[] {
    return [...this.tools.keys()];
  }
}

export function asMcpServer(mock: MockMcpServer): McpServer {
  return mock as unknown as McpServer;
}
