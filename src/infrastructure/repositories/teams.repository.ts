import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Team {
  uuid: string;
  name?: string;
  [key: string]: unknown;
}

export interface TeamListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface TeamsRepository {
  list(accountUuid: UUID, params?: TeamListParams): Promise<Result<PaginatedResponse<Team>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Team>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Team>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Team>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliTeamsRepository implements TeamsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: TeamListParams): Promise<Result<PaginatedResponse<Team>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Team>>(`/accounts/${accountUuid}/teams`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Team>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Team>>(`/teams/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Team>, HttpError>> {
    return this.http.post<SingleResponse<Team>>(`/accounts/${accountUuid}/teams`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Team>, HttpError>> {
    return this.http.put<SingleResponse<Team>>(`/teams/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/teams/${uuid}`);
  }
}
