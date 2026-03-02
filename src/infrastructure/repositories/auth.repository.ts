import type { Result } from 'neverthrow';
import type { HttpError } from '../../shared/errors/index.js';
import type { HttpClient } from '../http/http-client.js';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string | number;
  uuid?: string;
  name: string;
  email: string;
  [key: string]: unknown;
}

export interface AuthToken {
  token?: string;
  access_token?: string;
  [key: string]: unknown;
}

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<Result<AuthToken, HttpError>>;
  getMe(): Promise<Result<AuthUser, HttpError>>;
  logout(): Promise<Result<unknown, HttpError>>;
}

export class PoliAuthRepository implements AuthRepository {
  constructor(private readonly http: HttpClient) {}

  async login(credentials: LoginCredentials): Promise<Result<AuthToken, HttpError>> {
    return this.http.post<AuthToken>('/auth/login', credentials);
  }

  async getMe(): Promise<Result<AuthUser, HttpError>> {
    return this.http.get<AuthUser>('/auth/get-me');
  }

  async logout(): Promise<Result<unknown, HttpError>> {
    return this.http.post<unknown>('/auth/logout');
  }
}
