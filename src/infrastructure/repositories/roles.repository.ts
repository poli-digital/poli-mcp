import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Role {
  uuid: string;
  name?: string;
  permissions?: Permission[];
  [key: string]: unknown;
}

export interface Permission {
  uuid: string;
  name?: string;
  [key: string]: unknown;
}

export interface RoleListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface RolesRepository {
  list(params?: RoleListParams): Promise<Result<PaginatedResponse<Role>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Role>, HttpError>>;
  listPermissions(params?: RoleListParams): Promise<Result<PaginatedResponse<Permission>, HttpError>>;
  showPermission(uuid: UUID, include?: string): Promise<Result<SingleResponse<Permission>, HttpError>>;
}

export class PoliRolesRepository implements RolesRepository {
  constructor(private readonly http: HttpClient) {}

  async list(params?: RoleListParams): Promise<Result<PaginatedResponse<Role>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Role>>('/roles', queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Role>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Role>>(`/roles/${uuid}`, queryParams);
  }

  async listPermissions(params?: RoleListParams): Promise<Result<PaginatedResponse<Permission>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Permission>>('/permissions', queryParams);
  }

  async showPermission(uuid: UUID, include?: string): Promise<Result<SingleResponse<Permission>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Permission>>(`/permissions/${uuid}`, queryParams);
  }
}
