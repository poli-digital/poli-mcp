import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { UUID } from '../../shared/types/index.js';
import type { HttpClient } from '../http/http-client.js';

export interface UploadResult {
  uuid?: string;
  url?: string;
  filename?: string;
  mime_type?: string;
  size?: number;
  [key: string]: unknown;
}

export interface UploadsRepository {
  upload(accountUuid: UUID, formData: FormData): Promise<Result<UploadResult, HttpError>>;
}

export class PoliUploadsRepository implements UploadsRepository {
  constructor(private readonly http: HttpClient) {}

  async upload(accountUuid: UUID, formData: FormData): Promise<Result<UploadResult, HttpError>> {
    return this.http.postFormData<UploadResult>(`/accounts/${accountUuid}/uploads`, formData);
  }
}
