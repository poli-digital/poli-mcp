import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Tag {
  uuid: string;
  name?: string;
  color?: string;
  category?: string;
  [key: string]: unknown;
}

export interface TagListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  category?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface TagsRepository {
  list(accountUuid: UUID, params?: TagListParams): Promise<Result<PaginatedResponse<Tag>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Tag>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Tag>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Tag>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliTagsRepository implements TagsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: TagListParams): Promise<Result<PaginatedResponse<Tag>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Tag>>(`/accounts/${accountUuid}/tags`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Tag>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Tag>>(`/tags/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Tag>, HttpError>> {
    return this.http.post<SingleResponse<Tag>>(`/accounts/${accountUuid}/tags`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Tag>, HttpError>> {
    return this.http.put<SingleResponse<Tag>>(`/tags/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/tags/${uuid}`);
  }
}
