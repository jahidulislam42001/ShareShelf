import { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import type { ApiErrorBody, FieldError, Page } from '@/shared/types/api';
import { db, persist, type UserRow } from './db';

/**
 * A simulated backend that answers Axios calls inside the browser. It is only loaded when
 * VITE_USE_MOCKS=true and it enforces the same rules the real server must enforce, so screens
 * behave as they will in production. Nothing outside src/mocks may import from this folder
 * except main.tsx, through a dynamic import.
 */
export class HttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string, readonly fieldErrors?: FieldError[]) {
    super(message);
  }
}
export const notFound = (what: string) => new HttpError(404, 'NOT_FOUND', `${what} doesn’t exist or isn’t visible to you.`);
export const forbidden = (message = 'You don’t have permission to do this.') => new HttpError(403, 'FORBIDDEN', message);
export const conflict = (code: string, message: string) => new HttpError(409, code, message);
export const invalid = (field: string, message: string) => new HttpError(422, 'VALIDATION_FAILED', message, [{ field, message }]);

export interface Context {
  params: Record<string, string>;
  query: URLSearchParams;
  body: Record<string, unknown>;
  files: File[];
  /** The signed-in user, or null for a visitor. */
  viewer: UserRow | null;
  /** The signed-in user. Answers 401 when there is none. */
  user: UserRow;
}
type Handler = (context: Context) => unknown;
interface Route { method: string; pattern: RegExp; keys: string[]; handler: Handler }
const routes: Route[] = [];

export function route(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, handler: Handler): void {
  const keys: string[] = [];
  const source = path.replace(/:(\w+)/g, (_, key: string) => { keys.push(key); return '([^/]+)'; });
  routes.push({ method, pattern: new RegExp(`^${source}$`), keys, handler });
}

export function paginate<T>(rows: T[], query: URLSearchParams, defaultSize = 12): Page<T> {
  const size = Math.min(50, Math.max(1, Number(query.get('size')) || defaultSize));
  const page = Math.max(0, Number(query.get('page')) || 0);
  return { content: rows.slice(page * size, (page + 1) * size), page, size, totalElements: rows.length, totalPages: Math.ceil(rows.length / size) };
}

function viewerFor(config: InternalAxiosRequestConfig): UserRow | null {
  const token = String(config.headers.get('Authorization') ?? '').replace('Bearer ', '');
  if (!token) return null;
  const session = db.sessions.find((s) => s.token === token);
  const user = session && db.users.find((u) => u.id === session.userId);
  if (!user) throw new HttpError(401, 'SESSION_EXPIRED', 'Your session has ended. Log in again.');
  if (user.status !== 'ACTIVE') throw new HttpError(401, 'ACCOUNT_SUSPENDED', 'This account is not active.');
  return user;
}

function toQuery(params: unknown): URLSearchParams {
  const query = new URLSearchParams();
  Object.entries((params ?? {}) as Record<string, unknown>).forEach(([key, value]) => {
    (Array.isArray(value) ? value : [value]).forEach((v) => { if (v !== undefined && v !== null && v !== '') query.append(key, String(v)); });
  });
  return query;
}

export function handle(config: InternalAxiosRequestConfig): unknown {
  const method = (config.method ?? 'get').toUpperCase();
  const path = (config.url ?? '').split('?')[0] ?? '';
  const viewer = path === '/auth/login' ? null : viewerFor(config);
  // Exact routes (/items/mine) are tried before parameterised ones (/items/:id).
  const match = routes.filter((r) => r.method === method && r.pattern.test(path)).sort((a, b) => a.keys.length - b.keys.length)[0];
  if (!match) throw new HttpError(404, 'NO_ROUTE', `No simulated endpoint for ${method} ${path}.`);
  const values = match.pattern.exec(path)?.slice(1) ?? [];
  const isForm = config.data instanceof FormData;
  const context: Context = {
    params: Object.fromEntries(match.keys.map((key, i) => [key, decodeURIComponent(values[i] ?? '')])),
    query: toQuery(config.params),
    body: isForm || !config.data ? {} : typeof config.data === 'string' ? (JSON.parse(config.data) as Record<string, unknown>) : (config.data as Record<string, unknown>),
    files: isForm ? (config.data as FormData).getAll('images').filter((f): f is File => f instanceof File) : [],
    viewer,
    get user() {
      if (!viewer) throw new HttpError(401, 'UNAUTHENTICATED', 'Log in to continue.');
      return viewer;
    },
  };
  return match.handler(context);
}

export function createMockAdapter(latency = 250): AxiosAdapter {
  return async (config) => {
    if (latency) await new Promise((resolve) => setTimeout(resolve, latency * (0.6 + Math.random() * 0.8)));
    try {
      const data = await handle(config);
      if (config.method !== 'get') persist();
      // Copy, so screens can never change the simulated database by accident.
      return { data: { data: data === undefined ? null : structuredClone(data) }, status: 200, statusText: 'OK', headers: {}, config };
    } catch (error) {
      if (!(error instanceof HttpError)) throw error;
      const body: ApiErrorBody = { status: error.status, code: error.code, message: error.message, fieldErrors: error.fieldErrors };
      throw new AxiosError(error.message, String(error.status), config, null, { data: body, status: error.status, statusText: '', headers: new AxiosHeaders(), config });
    }
  };
}
