import assert from 'node:assert/strict';
import { describe, it, mock } from 'node:test';
import {
  BUSINESS_SIGNATURE_HEADER,
  BUSINESS_TIMESTAMP_HEADER,
  signBusinessPayload,
} from '../src/auth/hmac.js';
import {
  HanixBusinessError,
  HanixBusinessNetworkError,
} from '../src/errors.js';
import { signedRequest } from '../src/http/request.js';
import {
  API_KEY,
  BASE_URL,
  createFetchMock,
  jsonResponse,
  MERCHANT_ID,
} from './helpers.js';

const defaultOptions = {
  baseUrl: BASE_URL,
  merchantId: MERCHANT_ID,
  apiKey: API_KEY,
};

describe('signedRequest', () => {
  it('rechaza fetchImpl que no sea una función', async () => {
    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'GET',
          path: '/business/payment-orders',
          fetchImpl: 'no-es-fetch' as unknown as typeof fetch,
        }),
      /fetch no está disponible/,
    );
  });

  it('GET no envía Content-Type ni body y firma cuerpo vacío', async () => {
    const fetchMock = createFetchMock(() => jsonResponse({ items: [] }));
    await signedRequest({
      ...defaultOptions,
      method: 'GET',
      path: '/business/payment-orders',
      fetchImpl: fetchMock,
    });

    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(url, `${BASE_URL}/business/payment-orders`);
    assert.equal(init.method, 'GET');
    assert.equal(init.body, undefined);
    const headers = init.headers as Record<string, string>;
    assert.equal(headers['Content-Type'], undefined);
    assert.equal(headers['Accept'], 'application/json');
    assert.equal(headers['User-Agent'], '@hanix.io/business');

    const timestamp = headers[BUSINESS_TIMESTAMP_HEADER]!;
    assert.equal(
      headers[BUSINESS_SIGNATURE_HEADER],
      signBusinessPayload(API_KEY, timestamp, ''),
    );
  });

  it('normaliza baseUrl con barras finales y path sin barra inicial', async () => {
    const fetchMock = createFetchMock(() => jsonResponse(null));
    await signedRequest({
      ...defaultOptions,
      baseUrl: `${BASE_URL}/`,
      method: 'GET',
      path: 'business/payment-orders',
      fetchImpl: fetchMock,
    });
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    assert.equal(url, `${BASE_URL}/business/payment-orders`);
  });

  it('serializa query omitiendo undefined y cadenas vacías', async () => {
    const fetchMock = createFetchMock(() => jsonResponse({ items: [] }));
    await signedRequest({
      ...defaultOptions,
      method: 'GET',
      path: '/business/payment-orders',
      query: {
        status: 'pending',
        page: 2,
        merchant_reference: '',
        limit: undefined,
      },
      fetchImpl: fetchMock,
    });
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    const parsed = new URL(url);
    assert.equal(parsed.searchParams.get('status'), 'pending');
    assert.equal(parsed.searchParams.get('page'), '2');
    assert.equal(parsed.searchParams.has('merchant_reference'), false);
    assert.equal(parsed.searchParams.has('limit'), false);
  });

  it('usa userAgent personalizado', async () => {
    const fetchMock = createFetchMock(() => jsonResponse(null));
    await signedRequest({
      ...defaultOptions,
      method: 'GET',
      path: '/x',
      userAgent: 'mi-app/1.0',
      fetchImpl: fetchMock,
    });
    const headers = fetchMock.mock.calls[0]!.arguments[1]!
      .headers as Record<string, string>;
    assert.equal(headers['User-Agent'], 'mi-app/1.0');
  });

  it('lanza HanixBusinessError con message del cuerpo JSON', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ message: 'merchant_reference ya existe' }, 409),
    );
    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'POST',
          path: '/business/payment-orders',
          body: '{}',
          fetchImpl: fetchMock,
        }),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessError);
        assert.equal(error.status, 409);
        assert.equal(error.message, 'merchant_reference ya existe');
        assert.equal(error.body?.message, 'merchant_reference ya existe');
        return true;
      },
    );
  });

  it('usa mensaje genérico si el error no trae message', async () => {
    const fetchMock = createFetchMock(() =>
      new Response('Internal Server Error', { status: 500 }),
    );
    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'GET',
          path: '/x',
          fetchImpl: fetchMock,
        }),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessError);
        assert.equal(error.status, 500);
        assert.match(error.message, /respondió 500/);
        return true;
      },
    );
  });

  it('devuelve null en respuesta 200 con cuerpo vacío', async () => {
    const fetchMock = createFetchMock(() => new Response('', { status: 200 }));
    const result = await signedRequest<null>({
      ...defaultOptions,
      method: 'GET',
      path: '/x',
      fetchImpl: fetchMock,
    });
    assert.equal(result, null);
  });

  it('devuelve texto si el JSON de éxito es inválido', async () => {
    const fetchMock = createFetchMock(() =>
      new Response('not-json{', { status: 200 }),
    );
    const result = await signedRequest({
      ...defaultOptions,
      method: 'GET',
      path: '/x',
      fetchImpl: fetchMock,
    });
    assert.equal(result, 'not-json{');
  });

  it('envuelve fallos de red en HanixBusinessNetworkError', async () => {
    const fetchMock = createFetchMock(() => {
      throw new Error('ECONNREFUSED');
    });
    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'GET',
          path: '/x',
          fetchImpl: fetchMock,
        }),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessNetworkError);
        assert.match(error.message, /Error de red/);
        assert.ok(error.cause instanceof Error);
        return true;
      },
    );
  });

  it('re-lanza HanixBusinessError sin envolver', async () => {
    const fetchMock = createFetchMock(() => jsonResponse({ message: 'x' }, 401));
    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'GET',
          path: '/x',
          fetchImpl: fetchMock,
        }),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessError);
        assert.equal(error.status, 401);
        return true;
      },
    );
  });

  it('aborta por timeout y lanza HanixBusinessNetworkError', async () => {
    const fetchMock = mock.fn((_url: string, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const error = new Error('Aborted');
          error.name = 'AbortError';
          reject(error);
        });
      });
    });

    await assert.rejects(
      () =>
        signedRequest({
          ...defaultOptions,
          method: 'GET',
          path: '/x',
          timeoutMs: 30,
          fetchImpl: fetchMock as unknown as typeof fetch,
        }),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessNetworkError);
        assert.match(error.message, /tiempo de espera \(30 ms\)/);
        return true;
      },
    );
  });
});
