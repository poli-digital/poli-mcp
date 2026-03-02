import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface User {
  uuid: string;
  name?: string;
  email?: string;
  status?: string;
  [key: string]: unknown;
}

export interface UserListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface UsersRepository {
  list(accountUuid: UUID, params?: UserListParams): Promise<Result<PaginatedResponse<User>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<User>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<User>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<User>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  changeServiceStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  getActiveAccount(uuid: UUID): Promise<Result<unknown, HttpError>>;
  changeActiveAccount(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  addAccountChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  removeAccountChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  attachRole(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  detachRole(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  addTeam(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  removeTeam(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
}

export class PoliUsersRepository implements UsersRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: UserListParams): Promise<Result<PaginatedResponse<User>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<User>>(`/accounts/${accountUuid}/users`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<User>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<User>>(`/users/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<User>, HttpError>> {
    return this.http.post<SingleResponse<User>>(`/accounts/${accountUuid}/users`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<User>, HttpError>> {
    return this.http.put<SingleResponse<User>>(`/users/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/users/${uuid}`);
  }

  async changeServiceStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/service`, body);
  }

  async getActiveAccount(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.get<unknown>(`/users/${uuid}/active-account`);
  }

  async changeActiveAccount(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/active-account`, body);
  }

  async addAccountChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/add-account-channel`, body);
  }

  async removeAccountChannel(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/remove-account-channel`, body);
  }

  async attachRole(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/attach-role`, body);
  }

  async detachRole(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/detach-role`, body);
  }

  async addTeam(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/add-team`, body);
  }

  async removeTeam(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/users/${uuid}/remove-team`, body);
  }
}
