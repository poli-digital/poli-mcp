import { type Result } from 'neverthrow';
import type { BaseError } from '../errors/base.error.js';

/** Standard async result type used throughout the application */
export type AsyncResult<T, E extends BaseError = BaseError> = Promise<Result<T, E>>;

/** UUID string type alias for clarity */
export type UUID = string;

/** Pagination parameters common to all list endpoints */
export interface PaginationParams {
  page?: number;
  per_page?: number;
}

/** Sorting parameters */
export interface SortParams {
  order?: string;
}

/** Search parameter */
export interface SearchParams {
  search?: string;
}

/** Include parameter for extra fields */
export interface IncludeParams {
  include?: string;
}

/** Combined query parameters for list endpoints */
export interface ListQueryParams
  extends PaginationParams,
    SortParams,
    SearchParams,
    IncludeParams {
  [key: string]: string | number | boolean | undefined;
}

/** Standard paginated response envelope */
export interface PaginatedResponse<T> {
  data: T[];
  meta?: {
    current_page: number;
    from: number;
    last_page: number;
    per_page: number;
    to: number;
    total: number;
  };
  links?: {
    first?: string;
    last?: string;
    prev?: string | null;
    next?: string | null;
  };
}

/** Standard single-item response envelope */
export interface SingleResponse<T> {
  data: T;
}

/** HTTP methods supported by the client */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/** Request options for the HTTP client */
export interface RequestOptions {
  method: HttpMethod;
  path: string;
  body?: unknown;
  queryParams?: Record<string, string | number | boolean | undefined>;
  headers?: Record<string, string>;
  isMultipart?: boolean;
  formData?: FormData;
}
