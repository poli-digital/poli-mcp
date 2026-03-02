import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Chat {
  uuid: string;
  status?: string;
  read_status?: string;
  [key: string]: unknown;
}

export interface ChatListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  status?: string;
  read_status?: string;
  assigned?: string;
  filters?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface ChatsRepository {
  list(accountUuid: UUID, params?: ChatListParams): Promise<Result<PaginatedResponse<Chat>, HttpError>>;
}

export class PoliChatsRepository implements ChatsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: ChatListParams): Promise<Result<PaginatedResponse<Chat>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Chat>>(`/accounts/${accountUuid}/chats`, queryParams);
  }
}
