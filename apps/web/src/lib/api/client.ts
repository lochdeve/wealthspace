import { getPublicApiBaseUrl, getServerApiBaseUrl } from '@/lib/env';
import { AUTH_ERROR_CODES, parseErrorResponse } from '@/lib/api/errors';
import { redirectBrowserToLogin } from '@/lib/auth/login-redirect';

export type ApiRequestOptions = Omit<RequestInit, 'body'> & {
  body?: BodyInit | object | null;
  /** Forward session cookie on the server (RSC / Server Actions). */
  cookieHeader?: string;
};

function resolveApiBaseUrl(): string {
  if (typeof window !== 'undefined') {
    // Browser: same-origin proxy (/api/v1 → backend), keeps the session cookie first-party.
    return getPublicApiBaseUrl();
  }
  // Server (RSC / Server Actions): call the backend directly to avoid self-proxy hops
  // and Vercel deployment protection. The session cookie is forwarded via cookieHeader.
  const proxyTarget = process.env.API_PROXY_TARGET?.trim();
  if (proxyTarget) {
    return proxyTarget.replace(/\/$/, '');
  }
  return getServerApiBaseUrl();
}

function buildApiUrl(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  const base = resolveApiBaseUrl();
  return new URL(`/api/v1${normalized}`, `${base}/`).href;
}

function serializeBody(body: ApiRequestOptions['body']): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }
  if (
    typeof body === 'object' &&
    !(body instanceof FormData) &&
    !(body instanceof URLSearchParams)
  ) {
    return JSON.stringify(body);
  }
  return body as BodyInit;
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { cookieHeader, body, headers: inputHeaders, ...init } = options;
  const headers = new Headers(inputHeaders);
  const serialized = serializeBody(body);
  if (serialized !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (cookieHeader) {
    headers.set('Cookie', cookieHeader);
  }

  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers,
    body: serialized,
    credentials: cookieHeader ? 'omit' : 'include',
    cache: 'no-store',
  });

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    const apiError = await parseErrorResponse(response);
    if (
      typeof window !== 'undefined' &&
      apiError.statusCode === 401 &&
      apiError.code === AUTH_ERROR_CODES.UNAUTHENTICATED
    ) {
      redirectBrowserToLogin();
    }
    throw apiError;
  }

  const text = await response.text();
  if (text.length === 0) {
    return undefined as T;
  }

  return JSON.parse(text) as T;
}
