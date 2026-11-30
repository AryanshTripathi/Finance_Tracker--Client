import { tokenStore } from '../auth/tokenStore';

// "/api" (dev proxy / same-origin reverse proxy) or an absolute backend URL like https://api.example.com.
// Trailing slashes are dropped so paths don't end up as "//transactions".
const BASE_URL = ((import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/** Called when an authenticated request comes back 401 (expired / revoked token). */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

type Query = Record<string, string | number | boolean | undefined | null>;

interface RequestOptions {
  query?: Query;
  body?: unknown;
  /** Skip the Authorization header (login/register). */
  anonymous?: boolean;
}

function buildUrl(path: string, query?: Query): string {
  const url = `${BASE_URL}${path}`;
  if (!query) return url;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value));
  }
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

const FALLBACK_MESSAGES: Record<number, string> = {
  400: 'The request was invalid.',
  401: 'Your session has expired. Please sign in again.',
  403: "You don't have access to that.",
  404: 'Not found.',
  409: 'That conflicts with existing data.',
  410: 'That has expired.',
};

async function readError(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { errorMessage?: string };
    if (data?.errorMessage) return data.errorMessage;
  } catch {
    /* non-JSON error body */
  }
  return FALLBACK_MESSAGES[res.status] ?? `Request failed (${res.status}).`;
}

export async function request<T>(method: string, path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  const token = opts.anonymous ? null : tokenStore.get();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
  } catch {
    throw new ApiError(0, "Can't reach the server. Check that the backend is running.");
  }

  if (!res.ok) {
    const message = await readError(res);
    if (res.status === 401 && token) onUnauthorized?.();
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
