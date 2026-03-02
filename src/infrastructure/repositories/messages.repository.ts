import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Message {
  uuid: string;
  type?: string;
  content?: string;
  status?: string;
  [key: string]: unknown;
}

export interface MessageListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  created_at?: string;
  status?: string;
  type?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface MessagesRepository {
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Message>, HttpError>>;
  list(accountUuid: UUID, params?: MessageListParams): Promise<Result<PaginatedResponse<Message>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Message>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  send(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Message>, HttpError>>;
}

export class PoliMessagesRepository implements MessagesRepository {
  constructor(private readonly http: HttpClient) {}

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Message>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Message>>(`/messages/${uuid}`, queryParams);
  }

  async list(accountUuid: UUID, params?: MessageListParams): Promise<Result<PaginatedResponse<Message>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Message>>(`/accounts/${accountUuid}/messages`, queryParams);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Message>, HttpError>> {
    return this.http.put<SingleResponse<Message>>(`/messages/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/messages/${uuid}`);
  }

  async send(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Message>, HttpError>> {
    return this.http.post<SingleResponse<Message>>(`/accounts/${accountUuid}/messages`, body);
  }
}
