import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Application {
  uuid: string;
  name?: string;
  status?: string;
  [key: string]: unknown;
}

export interface AppToken {
  uuid: string;
  token?: string;
  [key: string]: unknown;
}

export interface AppWebhook {
  uuid: string;
  url?: string;
  subscriptions?: string[];
  [key: string]: unknown;
}

export interface CreateWebhookBody {
  url: string;
  subscriptions: string[];
  [key: string]: unknown;
}

export interface ApplicationListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface ApplicationsRepository {
  list(accountUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<Application>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Application>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Application>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Application>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  changePublication(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  changeStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  subscribe(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  unsubscribe(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;

  // Tokens
  listTokens(appUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<AppToken>, HttpError>>;
  showToken(uuid: UUID, include?: string): Promise<Result<SingleResponse<AppToken>, HttpError>>;
  createToken(appUuid: UUID, body: unknown): Promise<Result<SingleResponse<AppToken>, HttpError>>;
  updateToken(uuid: UUID, body: unknown): Promise<Result<SingleResponse<AppToken>, HttpError>>;
  deleteToken(uuid: UUID): Promise<Result<unknown, HttpError>>;
  deleteAllTokens(appUuid: UUID, confirmation: string): Promise<Result<unknown, HttpError>>;

  // Webhooks
  listWebhooks(appUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<AppWebhook>, HttpError>>;
  showWebhook(uuid: UUID, include?: string): Promise<Result<SingleResponse<AppWebhook>, HttpError>>;
  createWebhook(appUuid: UUID, body: CreateWebhookBody): Promise<Result<SingleResponse<AppWebhook>, HttpError>>;
  updateWebhook(uuid: UUID, body: Partial<CreateWebhookBody>): Promise<Result<SingleResponse<AppWebhook>, HttpError>>;
  deleteWebhook(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliApplicationsRepository implements ApplicationsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<Application>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Application>>(`/accounts/${accountUuid}/applications`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Application>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Application>>(`/applications/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Application>, HttpError>> {
    return this.http.post<SingleResponse<Application>>(`/accounts/${accountUuid}/applications`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Application>, HttpError>> {
    return this.http.put<SingleResponse<Application>>(`/applications/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/applications/${uuid}`);
  }

  async changePublication(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/applications/${uuid}/publication`, body);
  }

  async changeStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/applications/${uuid}/status`, body);
  }

  async subscribe(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/applications/${uuid}/subscribe`, body);
  }

  async unsubscribe(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/applications/${uuid}/unsubscribe`, body);
  }

  async listTokens(appUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<AppToken>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<AppToken>>(`/applications/${appUuid}/tokens`, queryParams);
  }

  async showToken(uuid: UUID, include?: string): Promise<Result<SingleResponse<AppToken>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<AppToken>>(`/tokens/${uuid}`, queryParams);
  }

  async createToken(appUuid: UUID, body: unknown): Promise<Result<SingleResponse<AppToken>, HttpError>> {
    return this.http.post<SingleResponse<AppToken>>(`/applications/${appUuid}/tokens`, body);
  }

  async updateToken(uuid: UUID, body: unknown): Promise<Result<SingleResponse<AppToken>, HttpError>> {
    return this.http.put<SingleResponse<AppToken>>(`/tokens/${uuid}`, body);
  }

  async deleteToken(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/tokens/${uuid}`);
  }

  async deleteAllTokens(appUuid: UUID, confirmation: string): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/applications/${appUuid}/tokens/delete-all`, { confirmation });
  }

  async listWebhooks(appUuid: UUID, params?: ApplicationListParams): Promise<Result<PaginatedResponse<AppWebhook>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<AppWebhook>>(`/applications/${appUuid}/webhooks`, queryParams);
  }

  async showWebhook(uuid: UUID, include?: string): Promise<Result<SingleResponse<AppWebhook>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<AppWebhook>>(`/webhooks/${uuid}`, queryParams);
  }

  async createWebhook(appUuid: UUID, body: CreateWebhookBody): Promise<Result<SingleResponse<AppWebhook>, HttpError>> {
    return this.http.post<SingleResponse<AppWebhook>>(`/applications/${appUuid}/webhooks`, body);
  }

  async updateWebhook(uuid: UUID, body: Partial<CreateWebhookBody>): Promise<Result<SingleResponse<AppWebhook>, HttpError>> {
    return this.http.put<SingleResponse<AppWebhook>>(`/webhooks/${uuid}`, body);
  }

  async deleteWebhook(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/webhooks/${uuid}`);
  }
}
