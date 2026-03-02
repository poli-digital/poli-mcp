import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Account {
  uuid: string;
  name?: string;
  [key: string]: unknown;
}

export interface AccountChannel {
  uuid: string;
  name?: string;
  type?: string;
  status?: string;
  [key: string]: unknown;
}

export interface AccountListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface AccountChannelListParams extends AccountListParams {}

export interface AccountsRepository {
  list(params?: AccountListParams): Promise<Result<PaginatedResponse<Account>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Account>, HttpError>>;
  create(body: unknown): Promise<Result<SingleResponse<Account>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Account>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  changeSubscription(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;

  // Account Channels
  listChannels(accountUuid: UUID, params?: AccountChannelListParams): Promise<Result<PaginatedResponse<AccountChannel>, HttpError>>;
  showChannel(uuid: UUID, include?: string): Promise<Result<SingleResponse<AccountChannel>, HttpError>>;
  createChannel(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<AccountChannel>, HttpError>>;
  updateChannel(uuid: UUID, body: unknown): Promise<Result<SingleResponse<AccountChannel>, HttpError>>;
  configChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  statusChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  integratorChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  externalConnectionChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  displayOnWebchatChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  deleteChannel(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliAccountsRepository implements AccountsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(params?: AccountListParams): Promise<Result<PaginatedResponse<Account>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Account>>('/accounts', queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Account>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Account>>(`/accounts/${uuid}`, queryParams);
  }

  async create(body: unknown): Promise<Result<SingleResponse<Account>, HttpError>> {
    return this.http.post<SingleResponse<Account>>('/accounts', body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Account>, HttpError>> {
    return this.http.put<SingleResponse<Account>>(`/accounts/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/accounts/${uuid}`);
  }

  async changeSubscription(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/accounts/${uuid}/subscription`, body);
  }

  async listChannels(accountUuid: UUID, params?: AccountChannelListParams): Promise<Result<PaginatedResponse<AccountChannel>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<AccountChannel>>(`/accounts/${accountUuid}/account-channels`, queryParams);
  }

  async showChannel(uuid: UUID, include?: string): Promise<Result<SingleResponse<AccountChannel>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<AccountChannel>>(`/account-channels/${uuid}`, queryParams);
  }

  async createChannel(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<AccountChannel>, HttpError>> {
    return this.http.post<SingleResponse<AccountChannel>>(`/accounts/${accountUuid}/account-channels`, body);
  }

  async updateChannel(uuid: UUID, body: unknown): Promise<Result<SingleResponse<AccountChannel>, HttpError>> {
    return this.http.put<SingleResponse<AccountChannel>>(`/account-channels/${uuid}`, body);
  }

  async configChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/account-channels/${uuid}/config`, body);
  }

  async statusChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/account-channels/${uuid}/status`, body);
  }

  async integratorChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/account-channels/${uuid}/integrator`, body);
  }

  async externalConnectionChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/account-channels/${uuid}/external-connection`, body);
  }

  async displayOnWebchatChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/account-channels/${uuid}/display-on-webchat`, body);
  }

  async deleteChannel(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/account-channels/${uuid}`);
  }
}
