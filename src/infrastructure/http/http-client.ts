import { err, ok, type Result } from 'neverthrow';
import { HttpError } from '../../shared/errors/index.js';
import { buildQueryString } from '../../shared/utils/index.js';
import type { RequestOptions } from '../../shared/types/index.js';
import type { AppConfig } from '../config/env.config.js';

/**
 * HTTP client for the Poli Digital API.
 * All API calls are routed through this class, which handles:
 * - Bearer token authentication
 * - Query string building
 * - JSON serialization/deserialization
 * - Structured error handling
 */
export class HttpClient {
  private readonly baseUrl: string;
  private readonly token: string;

  constructor(config: AppConfig) {
    this.baseUrl = config.poliBaseUrl;
    this.token = config.poliApiToken;
  }

  /**
   * Performs a GET request to the given path with optional query parameters.
   */
  async get<T>(
    path: string,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Promise<Result<T, HttpError>> {
    return this.request<T>({ method: 'GET', path, queryParams });
  }

  /**
   * Performs a POST request with a JSON body.
   */
  async post<T>(
    path: string,
    body?: unknown,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Promise<Result<T, HttpError>> {
    return this.request<T>({ method: 'POST', path, body, queryParams });
  }

  /**
   * Performs a PUT request with a JSON body.
   */
  async put<T>(
    path: string,
    body?: unknown,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Promise<Result<T, HttpError>> {
    return this.request<T>({ method: 'PUT', path, body, queryParams });
  }

  /**
   * Performs a DELETE request.
   */
  async delete<T>(
    path: string,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Promise<Result<T, HttpError>> {
    return this.request<T>({ method: 'DELETE', path, queryParams });
  }

  /**
   * Performs a multipart/form-data POST request (for file uploads).
   */
  async postFormData<T>(
    path: string,
    formData: FormData,
    queryParams?: Record<string, string | number | boolean | undefined>,
  ): Promise<Result<T, HttpError>> {
    return this.request<T>({
      method: 'POST',
      path,
      isMultipart: true,
      formData,
      queryParams,
    });
  }

  /**
   * Core request method that handles all HTTP communication.
   */
  private async request<T>(options: RequestOptions): Promise<Result<T, HttpError>> {
    const { method, path, body, queryParams, isMultipart, formData } = options;

    const queryString = queryParams ? buildQueryString(queryParams) : '';
    const url = `${this.baseUrl}${path}${queryString}`;

    const headers: Record<string, string> = {
      Authorization: `Bearer ${this.token}`,
      Accept: 'application/json',
    };

    if (!isMultipart) {
      headers['Content-Type'] = 'application/json';
    }

    let requestInit: RequestInit;

    if (isMultipart && formData) {
      requestInit = {
        method,
        headers,
        body: formData,
      };
    } else if (body !== undefined) {
      requestInit = {
        method,
        headers,
        body: JSON.stringify(body),
      };
    } else {
      requestInit = {
        method,
        headers,
      };
    }

    try {
      const response = await fetch(url, requestInit);

      if (!response.ok) {
        let responseBody: unknown;
        try {
          responseBody = await response.json();
        } catch {
          responseBody = await response.text();
        }

        return err(
          new HttpError(
            response.status,
            `HTTP ${response.status} ${response.statusText} for ${method} ${path}`,
            responseBody,
          ),
        );
      }

      // Handle 204 No Content
      if (response.status === 204) {
        return ok({} as T);
      }

      // Handle empty responses
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        const text = await response.text();
        return ok(text as unknown as T);
      }

      const data = (await response.json()) as T;
      return ok(data);
    } catch (error) {
      if (error instanceof HttpError) {
        return err(error);
      }

      const message = error instanceof Error ? error.message : String(error);
      return err(new HttpError(0, `Network error: ${message}`));
    }
  }
}
