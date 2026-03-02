import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Organization {
  uuid: string;
  name?: string;
  phone?: string;
  email?: string;
  doc?: string;
  segment?: string;
  picture?: string;
  [key: string]: unknown;
}

export interface OrganizationAddress {
  type?: string;
  country_code?: string;
  country?: string;
  postal_code?: string;
  state?: string;
  city?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  complement?: string;
}

export interface CreateOrganizationBody {
  attributes: {
    name: string;
    phone?: string;
    email?: string;
    doc?: string;
    segment?: string;
    picture?: string;
  };
  addresses?: OrganizationAddress[];
}

export interface UpdateOrganizationBody {
  attributes?: Partial<CreateOrganizationBody['attributes']>;
  addresses?: OrganizationAddress[];
}

export interface OrganizationListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface OrganizationsRepository {
  list(params?: OrganizationListParams): Promise<Result<PaginatedResponse<Organization>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Organization>, HttpError>>;
  create(body: CreateOrganizationBody): Promise<Result<SingleResponse<Organization>, HttpError>>;
  update(uuid: UUID, body: UpdateOrganizationBody): Promise<Result<SingleResponse<Organization>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  changeSubscription(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
}

export class PoliOrganizationsRepository implements OrganizationsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(params?: OrganizationListParams): Promise<Result<PaginatedResponse<Organization>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Organization>>('/organizations', queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Organization>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Organization>>(`/organizations/${uuid}`, queryParams);
  }

  async create(body: CreateOrganizationBody): Promise<Result<SingleResponse<Organization>, HttpError>> {
    return this.http.post<SingleResponse<Organization>>('/organizations', body);
  }

  async update(uuid: UUID, body: UpdateOrganizationBody): Promise<Result<SingleResponse<Organization>, HttpError>> {
    return this.http.put<SingleResponse<Organization>>(`/organizations/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/organizations/${uuid}`);
  }

  async changeSubscription(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/organizations/${uuid}/subscription`, body);
  }
}
