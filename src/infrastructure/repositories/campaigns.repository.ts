import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Campaign {
  uuid: string;
  name?: string;
  status?: string;
  [key: string]: unknown;
}

export interface CampaignListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  created_at?: string;
  status?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface CampaignsRepository {
  list(accountUuid: UUID, params?: CampaignListParams): Promise<Result<PaginatedResponse<Campaign>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Campaign>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Campaign>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Campaign>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
}

export class PoliCampaignsRepository implements CampaignsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: CampaignListParams): Promise<Result<PaginatedResponse<Campaign>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Campaign>>(`/accounts/${accountUuid}/campaigns`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Campaign>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Campaign>>(`/campaigns/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Campaign>, HttpError>> {
    return this.http.post<SingleResponse<Campaign>>(`/accounts/${accountUuid}/campaigns`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Campaign>, HttpError>> {
    return this.http.put<SingleResponse<Campaign>>(`/campaigns/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/campaigns/${uuid}`);
  }
}
