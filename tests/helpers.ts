import { mock } from 'node:test';

export const MERCHANT_ID = 'a1b2c3d4-e5f6-4789-a012-3456789abcde';
export const API_KEY = 'hx_live_00000000-0000-4000-8000-000000000001';
export const BASE_URL = 'https://api.hanix.io/api/v1';

export function jsonResponse(
  body: unknown,
  status = 200,
  init?: ResponseInit,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
    ...init,
  });
}

export function createFetchMock(
  handler: (...args: Parameters<typeof fetch>) => Promise<Response> | Response,
): ReturnType<typeof mock.fn<typeof fetch>> {
  return mock.fn(async (...args: Parameters<typeof fetch>) => handler(...args));
}

export function asFetch(
  fn: ReturnType<typeof mock.fn<typeof fetch>>,
): typeof fetch {
  return fn as unknown as typeof fetch;
}
