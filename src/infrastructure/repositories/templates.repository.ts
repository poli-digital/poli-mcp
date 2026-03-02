import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Template {
  uuid: string;
  name?: string;
  status?: string;
  category?: string;
  [key: string]: unknown;
}

export interface TemplateListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  status?: string;
  category?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface TemplatesRepository {
  list(accountUuid: UUID, params?: TemplateListParams): Promise<Result<PaginatedResponse<Template>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Template>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Template>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Template>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliTemplatesRepository implements TemplatesRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: TemplateListParams): Promise<Result<PaginatedResponse<Template>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Template>>(`/accounts/${accountUuid}/templates`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Template>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Template>>(`/templates/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Template>, HttpError>> {
    return this.http.post<SingleResponse<Template>>(`/accounts/${accountUuid}/templates`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Template>, HttpError>> {
    return this.http.put<SingleResponse<Template>>(`/templates/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/templates/${uuid}`);
  }
}
