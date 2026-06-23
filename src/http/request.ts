import { buildBusinessAuthHeaders } from '../auth/hmac.js';
import {
  HanixBusinessError,
  HanixBusinessNetworkError,
  type HanixBusinessApiErrorBody,
} from '../errors.js';

const DEFAULT_TIMEOUT_MS = 30_000;
const DEFAULT_USER_AGENT = '@hanix.io/business';

export type SignedRequestOptions = {
  baseUrl: string;
  merchantId: string;
  apiKey: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  path: string;
  query?: Record<string, string | number | undefined>;
  body?: string;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
  userAgent?: string;
};

export async function signedRequest<T>(options: SignedRequestOptions): Promise<T> {
  const fetchFn = options.fetchImpl ?? globalThis.fetch;
  if (typeof fetchFn !== 'function') {
    throw new Error('fetch no está disponible; pase fetchImpl en Node < 18');
  }

  const rawBody = options.body ?? '';
  const url = buildUrl(options.baseUrl, options.path, options.query);
  const authHeaders = buildBusinessAuthHeaders({
    merchantId: options.merchantId,
    apiKey: options.apiKey,
    rawBody,
  });

  const headers: Record<string, string> = {
    Accept: 'application/json',
    'User-Agent': options.userAgent ?? DEFAULT_USER_AGENT,
    ...authHeaders,
  };

  if (rawBody.length > 0) {
    headers['Content-Type'] = 'application/json';
  }

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const init: RequestInit = {
      method: options.method,
      headers,
      signal: controller.signal,
    };
    if (rawBody.length > 0) {
      init.body = rawBody;
    }
    const response = await fetchFn(url, init);

    const text = await response.text();
    const parsed = parseJson(text);

    if (!response.ok) {
      const body =
        parsed && typeof parsed === 'object'
          ? (parsed as HanixBusinessApiErrorBody)
          : undefined;
      const message =
        body?.message ??
        `Hanix Business API respondió ${response.status}`;
      throw new HanixBusinessError(message, response.status, body);
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof HanixBusinessError) {
      throw error;
    }
    if (error instanceof Error && error.name === 'AbortError') {
      throw new HanixBusinessNetworkError(
        `La solicitud excedió el tiempo de espera (${timeoutMs} ms)`,
        error,
      );
    }
    throw new HanixBusinessNetworkError(
      'Error de red al contactar Hanix Business API',
      error,
    );
  } finally {
    clearTimeout(timer);
  }
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | undefined>,
): string {
  const base = baseUrl.replace(/\/+$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

function parseJson(text: string): unknown {
  if (!text.trim()) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}
