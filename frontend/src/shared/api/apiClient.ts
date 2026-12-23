import axios, { AxiosError, type AxiosRequestConfig } from 'axios';
import { env } from '@/shared/lib/env';
import { tokenStore } from '@/shared/lib/tokenStore';
import type { ApiErrorBody, ApiResponse, FieldError } from '@/shared/types/api';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly fieldErrors: FieldError[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 20_000,
  paramsSerializer: { indexes: null },
});

let onUnauthorized: () => void = () => {};
/** The auth provider registers here so an expired session signs the person out everywhere. */
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

apiClient.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError) {
    const body = error.response?.data as Partial<ApiErrorBody> | undefined;
    if (error.response) {
      return new ApiError(
        error.response.status,
        body?.code ?? 'UNKNOWN',
        body?.message ?? 'The server could not complete this request. Try again in a moment.',
        body?.fieldErrors,
      );
    }
    return new ApiError(0, 'NETWORK', 'ShareShelf can’t be reached. Check your connection and try again.');
  }
  return new ApiError(0, 'UNKNOWN', 'Something unexpected happened. Try again.');
}

apiClient.interceptors.response.use(undefined, (error: unknown) => {
  const apiError = toApiError(error);
  if (apiError.status === 401 && tokenStore.get()) onUnauthorized();
  return Promise.reject(apiError);
});

async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await apiClient.request<ApiResponse<T>>(config);
  return response.data?.data;
}

export const http = {
  get: <T>(url: string, params?: object) => request<T>({ method: 'GET', url, params }),
  post: <T = void>(url: string, data?: unknown) => request<T>({ method: 'POST', url, data }),
  put: <T = void>(url: string, data?: unknown) => request<T>({ method: 'PUT', url, data }),
  patch: <T = void>(url: string, data?: unknown) => request<T>({ method: 'PATCH', url, data }),
  delete: <T = void>(url: string) => request<T>({ method: 'DELETE', url }),
};
