import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Attendance {
  uuid: string;
  status?: string;
  [key: string]: unknown;
}

export interface AttendanceListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  status?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface AttendancesRepository {
  list(accountUuid: UUID, params?: AttendanceListParams): Promise<Result<PaginatedResponse<Attendance>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Attendance>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Attendance>, HttpError>>;
  changeStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  addParticipant(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
}

export class PoliAttendancesRepository implements AttendancesRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: AttendanceListParams): Promise<Result<PaginatedResponse<Attendance>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Attendance>>(`/accounts/${accountUuid}/attendances`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Attendance>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Attendance>>(`/attendances/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Attendance>, HttpError>> {
    return this.http.post<SingleResponse<Attendance>>(`/accounts/${accountUuid}/attendances`, body);
  }

  async changeStatus(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/attendances/${uuid}/status`, body);
  }

  async addParticipant(uuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/attendances/${uuid}/participants`, body);
  }
}
