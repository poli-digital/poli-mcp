import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { PaginatedResponse, SingleResponse, UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';
import { buildListQueryParams } from '../../shared/utils/index.js';

export interface Contact {
  uuid: string;
  name?: string;
  phone?: string;
  email?: string;
  [key: string]: unknown;
}

export interface ContactMessage {
  uuid: string;
  type?: string;
  content?: string;
  [key: string]: unknown;
}

export interface ContactAttendance {
  uuid: string;
  status?: string;
  [key: string]: unknown;
}

export interface SendMessageBody {
  type: 'text' | 'media' | 'template' | 'internal' | 'reply';
  content?: string;
  media_url?: string;
  template_uuid?: string;
  reply_to_uuid?: string;
  [key: string]: unknown;
}

export interface ContactListParams {
  page?: number;
  per_page?: number;
  search?: string;
  order?: string;
  include?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: string | number | boolean | undefined;
}

export interface ContactsRepository {
  list(accountUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<Contact>, HttpError>>;
  show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Contact>, HttpError>>;
  create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Contact>, HttpError>>;
  update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Contact>, HttpError>>;
  delete(uuid: UUID): Promise<Result<unknown, HttpError>>;
  deleteMultiple(accountUuid: UUID, body: { uuids: string[] }): Promise<Result<unknown, HttpError>>;

  // Messages
  listMessages(contactUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<ContactMessage>, HttpError>>;
  sendMessage(contactUuid: UUID, body: SendMessageBody): Promise<Result<SingleResponse<ContactMessage>, HttpError>>;
  sendMessageByPhone(accountUuid: UUID, contactChannelUid: string, body: SendMessageBody): Promise<Result<SingleResponse<ContactMessage>, HttpError>>;

  // Attendances
  listAttendances(contactUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<ContactAttendance>, HttpError>>;
  closeAttendance(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  forwardAttendance(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  markAsRead(contactUuid: UUID): Promise<Result<unknown, HttpError>>;
  markAsUnread(contactUuid: UUID): Promise<Result<unknown, HttpError>>;
  distribute(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;

  // Tags
  addTag(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;
  removeTag(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>>;

  // Imports
  importContacts(accountUuid: UUID, formData: FormData): Promise<Result<unknown, HttpError>>;
}

export class PoliContactsRepository implements ContactsRepository {
  constructor(private readonly http: HttpClient) {}

  async list(accountUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<Contact>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<Contact>>(`/accounts/${accountUuid}/contacts`, queryParams);
  }

  async show(uuid: UUID, include?: string): Promise<Result<SingleResponse<Contact>, HttpError>> {
    const queryParams = include ? { include } : undefined;
    return this.http.get<SingleResponse<Contact>>(`/contacts/${uuid}`, queryParams);
  }

  async create(accountUuid: UUID, body: unknown): Promise<Result<SingleResponse<Contact>, HttpError>> {
    return this.http.post<SingleResponse<Contact>>(`/accounts/${accountUuid}/contacts`, body);
  }

  async update(uuid: UUID, body: unknown): Promise<Result<SingleResponse<Contact>, HttpError>> {
    return this.http.put<SingleResponse<Contact>>(`/contacts/${uuid}`, body);
  }

  async delete(uuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/contacts/${uuid}`);
  }

  async deleteMultiple(accountUuid: UUID, body: { uuids: string[] }): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/accounts/${accountUuid}/contacts/delete-multiples`, body);
  }

  async listMessages(contactUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<ContactMessage>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<ContactMessage>>(`/contacts/${contactUuid}/messages`, queryParams);
  }

  async sendMessage(contactUuid: UUID, body: SendMessageBody): Promise<Result<SingleResponse<ContactMessage>, HttpError>> {
    return this.http.post<SingleResponse<ContactMessage>>(`/contacts/${contactUuid}/messages`, body);
  }

  async sendMessageByPhone(accountUuid: UUID, contactChannelUid: string, body: SendMessageBody): Promise<Result<SingleResponse<ContactMessage>, HttpError>> {
    return this.http.post<SingleResponse<ContactMessage>>(`/accounts/${accountUuid}/contacts/${contactChannelUid}/messages`, body);
  }

  async listAttendances(contactUuid: UUID, params?: ContactListParams): Promise<Result<PaginatedResponse<ContactAttendance>, HttpError>> {
    const queryParams = params ? buildListQueryParams(params) : undefined;
    return this.http.get<PaginatedResponse<ContactAttendance>>(`/contacts/${contactUuid}/attendances`, queryParams);
  }

  async closeAttendance(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/close`, body);
  }

  async forwardAttendance(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/forward`, body);
  }

  async markAsRead(contactUuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/read`);
  }

  async markAsUnread(contactUuid: UUID): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/unread`);
  }

  async distribute(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/distribute`, body);
  }

  async addTag(contactUuid: UUID, body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>(`/contacts/${contactUuid}/tags`, body);
  }

  async removeTag(contactUuid: UUID, _body: unknown): Promise<Result<unknown, HttpError>> {
    return this.http.delete<unknown>(`/contacts/${contactUuid}/tags`);
  }

  async importContacts(accountUuid: UUID, formData: FormData): Promise<Result<unknown, HttpError>> {
    return this.http.postFormData<unknown>(`/accounts/${accountUuid}/contacts/imports`, formData);
  }
}
