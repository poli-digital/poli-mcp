import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import type { AppConfig } from '../infrastructure/config/env.config.js';
import { HttpClient } from '../infrastructure/http/http-client.js';
import {
  PoliAuthRepository,
  PoliOrganizationsRepository,
  PoliAccountsRepository,
  PoliApplicationsRepository,
  PoliUsersRepository,
  PoliContactsRepository,
  PoliChatsRepository,
  PoliCampaignsRepository,
  PoliTagsRepository,
  PoliAttendancesRepository,
  PoliTeamsRepository,
  PoliMessagesRepository,
  PoliTemplatesRepository,
  PoliRolesRepository,
  PoliUploadsRepository,
} from '../infrastructure/repositories/index.js';
import { registerAuthTools } from './tools/auth.tools.js';
import { registerOrganizationTools } from './tools/organizations.tools.js';
import { registerAccountTools } from './tools/accounts.tools.js';
import { registerApplicationTools } from './tools/applications.tools.js';
import { registerUserTools } from './tools/users.tools.js';
import { registerContactTools } from './tools/contacts.tools.js';
import { registerChatTools } from './tools/chats.tools.js';
import { registerCampaignTools } from './tools/campaigns.tools.js';
import { registerTagTools } from './tools/tags.tools.js';
import { registerAttendanceTools } from './tools/attendances.tools.js';
import { registerTeamTools } from './tools/teams.tools.js';
import { registerMessageTools } from './tools/messages.tools.js';
import { registerTemplateTools } from './tools/templates.tools.js';
import { registerRoleTools } from './tools/roles.tools.js';
import { registerUploadTools } from './tools/uploads.tools.js';

/**
 * Creates and configures the MCP server with all domain tools registered.
 * Uses manual dependency injection to compose all layers.
 */
export async function createServer(config: AppConfig): Promise<void> {
  // Infrastructure layer: HTTP client
  const http = new HttpClient(config);

  // Infrastructure layer: repositories
  const authRepo = new PoliAuthRepository(http);
  const organizationsRepo = new PoliOrganizationsRepository(http);
  const accountsRepo = new PoliAccountsRepository(http);
  const applicationsRepo = new PoliApplicationsRepository(http);
  const usersRepo = new PoliUsersRepository(http);
  const contactsRepo = new PoliContactsRepository(http);
  const chatsRepo = new PoliChatsRepository(http);
  const campaignsRepo = new PoliCampaignsRepository(http);
  const tagsRepo = new PoliTagsRepository(http);
  const attendancesRepo = new PoliAttendancesRepository(http);
  const teamsRepo = new PoliTeamsRepository(http);
  const messagesRepo = new PoliMessagesRepository(http);
  const templatesRepo = new PoliTemplatesRepository(http);
  const rolesRepo = new PoliRolesRepository(http);
  const uploadsRepo = new PoliUploadsRepository(http);

  // MCP Server
  const server = new McpServer({
    name: 'poli-mcp',
    version: '1.0.0',
  });

  // Register all domain tool groups
  registerAuthTools(server, authRepo);
  registerOrganizationTools(server, organizationsRepo);
  registerAccountTools(server, accountsRepo, config);
  registerApplicationTools(server, applicationsRepo, config);
  registerUserTools(server, usersRepo, config);
  registerContactTools(server, contactsRepo, config);
  registerChatTools(server, chatsRepo, config);
  registerCampaignTools(server, campaignsRepo, config);
  registerTagTools(server, tagsRepo, config);
  registerAttendanceTools(server, attendancesRepo, config);
  registerTeamTools(server, teamsRepo, config);
  registerMessageTools(server, messagesRepo, config);
  registerTemplateTools(server, templatesRepo, config);
  registerRoleTools(server, rolesRepo);
  registerUploadTools(server, uploadsRepo, config);

  // Connect via stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr so it doesn't interfere with MCP stdio protocol
  process.stderr.write(`[poli-mcp] Server started. Account: ${config.poliAccountUuid}\n`);
}
