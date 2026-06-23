import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HanixBusinessClient,
  HANIX_BUSINESS_API_BASE_URL,
} from '../src/client.js';
import { HanixBusinessError } from '../src/errors.js';
import { signBusinessPayload } from '../src/auth/hmac.js';
import {
  API_KEY,
  asFetch,
  BASE_URL,
  createFetchMock,
  jsonResponse,
  MERCHANT_ID,
} from './helpers.js';

function clientWith(fetchMock: ReturnType<typeof createFetchMock>) {
  return new HanixBusinessClient({
    merchantId: MERCHANT_ID,
    apiKey: API_KEY,
    fetch: asFetch(fetchMock),
  });
}

describe('HanixBusinessClient configuración', () => {
  it('expone la URL base fija de producción', () => {
    assert.equal(
      HANIX_BUSINESS_API_BASE_URL,
      'https://api.hanix.io/api/v1',
    );
  });

  it('recorta espacios del merchantId', () => {
    const fetchMock = createFetchMock(() => jsonResponse({ items: [] }));
    const client = new HanixBusinessClient({
      merchantId: `  ${MERCHANT_ID}  `,
      apiKey: API_KEY,
      fetch: asFetch(fetchMock),
    });
    void client.listPaymentOrders();
    const headers = fetchMock.mock.calls[0]!.arguments[1]!
      .headers as Record<string, string>;
    assert.equal(headers['business-merchant-id'], MERCHANT_ID);
  });

  it('rechaza merchantId inválido al construir', () => {
    assert.throws(
      () =>
        new HanixBusinessClient({
          merchantId: 'no-uuid',
          apiKey: API_KEY,
        }),
      /UUID válido/,
    );
  });

  it('rechaza apiKey inválida al construir', () => {
    assert.throws(
      () =>
        new HanixBusinessClient({
          merchantId: MERCHANT_ID,
          apiKey: 'corta',
        }),
      /apiKey inválida/,
    );
  });
});

describe('HanixBusinessClient.createPaymentOrder', () => {
  it('POST con cuerpo estable y cabeceras HMAC', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ id: 'order-1', status: 'pending' }, 201),
    );
    const client = clientWith(fetchMock);

    await client.createPaymentOrder({
      merchant_reference: 'ref-42',
      amount_in_cents: 5000,
      currency_id: '00000000-0000-4000-8000-000000000001',
      country_id: '00000000-0000-4000-8000-000000000002',
      description: 'Test',
      metadata: { sku: 'x' },
    });

    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(url, `${BASE_URL}/business/payment-orders`);
    assert.equal(init.method, 'POST');
    const headers = init.headers as Record<string, string>;
    assert.equal(headers['Content-Type'], 'application/json');
    const body = init.body as string;
    assert.match(body, /"merchant_reference":"ref-42"/);
    assert.equal(
      headers['business-signature'],
      signBusinessPayload(
        API_KEY,
        headers['business-timestamp']!,
        body,
      ),
    );
  });
});

describe('HanixBusinessClient.listPaymentOrders', () => {
  it('GET con filtros en query', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, total_pages: 0 },
      }),
    );
    const client = clientWith(fetchMock);

    await client.listPaymentOrders({
      status: 'pending',
      page: 1,
      limit: 20,
      sort: 'created_at_desc',
    });

    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'GET');
    const parsed = new URL(url);
    assert.equal(parsed.pathname, '/api/v1/business/payment-orders');
    assert.equal(parsed.searchParams.get('status'), 'pending');
    assert.equal(parsed.searchParams.get('sort'), 'created_at_desc');
  });

  it('acepta params vacíos por defecto', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, total_pages: 0 },
      }),
    );
    await clientWith(fetchMock).listPaymentOrders();
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    assert.equal(new URL(url).search, '');
  });
});

describe('HanixBusinessClient.getPaymentOrder', () => {
  it('codifica caracteres especiales en el id', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ id: 'a/b', status: 'pending' }),
    );
    await clientWith(fetchMock).getPaymentOrder('orden/con espacio');
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    assert.equal(
      new URL(url).pathname,
      '/api/v1/business/payment-orders/orden%2Fcon%20espacio',
    );
  });

  it('propaga HanixBusinessError en 404', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ message: 'No encontrada' }, 404),
    );
    await assert.rejects(
      () => clientWith(fetchMock).getPaymentOrder('missing'),
      (error: unknown) => {
        assert.ok(error instanceof HanixBusinessError);
        assert.equal(error.status, 404);
        assert.equal(error.message, 'No encontrada');
        return true;
      },
    );
  });
});

describe('HanixBusinessClient.listMerchantPspMethods', () => {
  it('GET en /business/merchant-payment-settings/psp-methods con firma sobre cuerpo vacío', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse([
        {
          pspId: '00000000-0000-4000-8000-000000000010',
          pspName: 'Stripe',
          credentials: null,
          methods: [
            {
              id: '00000000-0000-4000-8000-000000000011',
              pspMethodId: '00000000-0000-4000-8000-000000000012',
              paymentMethodName: 'card',
              countryId: '00000000-0000-4000-8000-000000000002',
              countryIsoCode: 'CO',
              currencyId: '00000000-0000-4000-8000-000000000001',
              currencyIsoCode: 'COP',
              isActive: true,
            },
          ],
        },
      ]),
    );

    const result = await clientWith(fetchMock).listMerchantPspMethods();

    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'GET');
    assert.equal(
      new URL(url).pathname,
      '/api/v1/business/merchant-payment-settings/psp-methods',
    );
    const headers = init.headers as Record<string, string>;
    assert.equal(
      headers['business-signature'],
      signBusinessPayload(API_KEY, headers['business-timestamp']!, ''),
    );
    assert.equal(result.length, 1);
    assert.equal(result[0]!.methods[0]!.countryId, '00000000-0000-4000-8000-000000000002');
    assert.equal(result[0]!.methods[0]!.currencyId, '00000000-0000-4000-8000-000000000001');
  });
});

describe('HanixBusinessClient.listPaymentOrderAttempts', () => {
  it('GET en ruta /:id/attempts con query de estado', async () => {
    const orderId = '00000000-0000-4000-8000-000000000099';
    const fetchMock = createFetchMock(() =>
      jsonResponse({
        items: [],
        pagination: { page: 1, limit: 10, total: 0, total_pages: 0 },
      }),
    );

    await clientWith(fetchMock).listPaymentOrderAttempts(orderId, {
      status: 'succeeded',
      limit: 10,
    });

    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    const parsed = new URL(url);
    assert.equal(
      parsed.pathname,
      `/api/v1/business/payment-orders/${orderId}/attempts`,
    );
    assert.equal(parsed.searchParams.get('status'), 'succeeded');
    assert.equal(parsed.searchParams.get('limit'), '10');
  });
});

describe('HanixBusinessClient catálogo', () => {
  it('listCatalogProducts GET con filtros', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ items: [], total: 0, page: 1, limit: 20 }),
    );
    await clientWith(fetchMock).listCatalogProducts({
      status: 'active',
      q: 'camiseta',
      page: 2,
      inStock: true,
    });
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'GET');
    const parsed = new URL(url);
    assert.equal(
      parsed.pathname,
      '/api/v1/business/merchant-catalog/products',
    );
    assert.equal(parsed.searchParams.get('status'), 'active');
    assert.equal(parsed.searchParams.get('q'), 'camiseta');
    assert.equal(parsed.searchParams.get('page'), '2');
    assert.equal(parsed.searchParams.get('inStock'), 'true');
  });

  it('createCatalogProduct POST con cuerpo estable y firma HMAC', async () => {
    const productId = '00000000-0000-4000-8000-000000000030';
    const currencyId = '00000000-0000-4000-8000-000000000031';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ id: productId, name: 'Camiseta' }, 201),
    );
    await clientWith(fetchMock).createCatalogProduct({
      id: productId,
      name: 'Camiseta',
      currencyId,
    });
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(url, `${BASE_URL}/business/merchant-catalog/products`);
    assert.equal(init.method, 'POST');
    const body = init.body as string;
    assert.match(body, /"currencyId"/);
    const headers = init.headers as Record<string, string>;
    assert.equal(
      headers['business-signature'],
      signBusinessPayload(API_KEY, headers['business-timestamp']!, body),
    );
  });

  it('upsertCatalogCategories PUT en /categories/bulk', async () => {
    const categoryId = '00000000-0000-4000-8000-000000000040';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ categories: [{ id: categoryId, name: 'Ropa' }] }),
    );
    await clientWith(fetchMock).upsertCatalogCategories([
      { id: categoryId, name: 'Ropa', sortOrder: 0, isActive: true },
    ]);
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'PUT');
    assert.equal(
      new URL(url).pathname,
      '/api/v1/business/merchant-catalog/categories/bulk',
    );
  });

  it('deleteCatalogProducts DELETE con ids en el cuerpo', async () => {
    const productId = '00000000-0000-4000-8000-000000000050';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ deleted_count: 1 }),
    );
    await clientWith(fetchMock).deleteCatalogProducts([productId]);
    const [, init] = fetchMock.mock.calls[0]!.arguments as [string, RequestInit];
    assert.equal(init.method, 'DELETE');
    assert.ok((init.body as string).includes(productId));
  });
});

describe('HanixBusinessClient checkout y post-venta', () => {
  it('cancelBusinessPaymentOrder POST en /:id/cancel', async () => {
    const orderId = '00000000-0000-4000-8000-000000000060';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ id: orderId, status: 'cancelled' }),
    );
    await clientWith(fetchMock).cancelBusinessPaymentOrder(orderId, {
      description: 'cliente desistió',
    });
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'POST');
    assert.equal(
      new URL(url).pathname,
      `/api/v1/business/payment-orders/${orderId}/cancel`,
    );
    assert.match(init.body as string, /"description":"cliente desistió"/);
  });

  it('quoteBusinessCart POST en /business/cart/quote', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ items: [], subtotal_in_cents: 0 }),
    );
    await clientWith(fetchMock).quoteBusinessCart({
      items: [{ variant_id: '00000000-0000-4000-8000-000000000070', quantity: 2 }],
    });
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'POST');
    assert.equal(new URL(url).pathname, '/api/v1/business/cart/quote');
  });

  it('listBusinessSalesOrders GET con filtros', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ items: [], pagination: { page: 1, limit: 20, total: 0, total_pages: 0 } }),
    );
    await clientWith(fetchMock).listBusinessSalesOrders({
      status: 'pending_payment',
      page: 1,
    });
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    const parsed = new URL(url);
    assert.equal(parsed.pathname, '/api/v1/business/sales-orders');
    assert.equal(parsed.searchParams.get('status'), 'pending_payment');
  });

  it('changeBusinessSalesOrderFulfillment PATCH en /:id/fulfillment', async () => {
    const salesOrderId = '00000000-0000-4000-8000-000000000080';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ id: salesOrderId, fulfillment_status: 'shipped' }),
    );
    await clientWith(fetchMock).changeBusinessSalesOrderFulfillment(salesOrderId, {
      status: 'shipped',
      tracking_number: 'TRACK-1',
    });
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'PATCH');
    assert.equal(
      new URL(url).pathname,
      `/api/v1/business/sales-orders/${salesOrderId}/fulfillment`,
    );
  });

  it('listBusinessCheckoutPspMethods GET en /business/checkout/psp-methods', async () => {
    const countryId = '00000000-0000-4000-8000-000000000002';
    const currencyId = '00000000-0000-4000-8000-000000000001';
    const fetchMock = createFetchMock(() =>
      jsonResponse({ groups: [] }),
    );
    await clientWith(fetchMock).listBusinessCheckoutPspMethods({
      country_id: countryId,
      currency_id: currencyId,
    });
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    const parsed = new URL(url);
    assert.equal(parsed.pathname, '/api/v1/business/checkout/psp-methods');
    assert.equal(parsed.searchParams.get('country_id'), countryId);
    assert.equal(parsed.searchParams.get('currency_id'), currencyId);
  });
});

describe('HanixBusinessClient envíos y catálogo storefront', () => {
  it('listBusinessShippingZones GET en /business/shipping/zones', async () => {
    const fetchMock = createFetchMock(() => jsonResponse({ zones: [] }));
    await clientWith(fetchMock).listBusinessShippingZones();
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    assert.equal(
      new URL(url).pathname,
      '/api/v1/business/shipping/zones',
    );
  });

  it('deleteBusinessShippingZone DELETE devuelve void en 204', async () => {
    const zoneId = '00000000-0000-4000-8000-000000000090';
    const fetchMock = createFetchMock(() => new Response(null, { status: 204 }));
    await clientWith(fetchMock).deleteBusinessShippingZone(zoneId);
    const [url, init] = fetchMock.mock.calls[0]!.arguments as [
      string,
      RequestInit,
    ];
    assert.equal(init.method, 'DELETE');
    assert.equal(
      new URL(url).pathname,
      `/api/v1/business/shipping/zones/${zoneId}`,
    );
  });

  it('searchBusinessCatalogProducts GET en /business/catalog/products/search', async () => {
    const fetchMock = createFetchMock(() =>
      jsonResponse({ items: [], total: 0, page: 1, limit: 20 }),
    );
    await clientWith(fetchMock).searchBusinessCatalogProducts({ q: 'camiseta' });
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    const parsed = new URL(url);
    assert.equal(
      parsed.pathname,
      '/api/v1/business/catalog/products/search',
    );
    assert.equal(parsed.searchParams.get('q'), 'camiseta');
  });

  it('getBusinessCatalogProductBySlug codifica el slug', async () => {
    const fetchMock = createFetchMock(() => jsonResponse({ slug: 'camiseta/roja' }));
    await clientWith(fetchMock).getBusinessCatalogProductBySlug('camiseta/roja');
    const [url] = fetchMock.mock.calls[0]!.arguments as [string];
    assert.equal(
      new URL(url).pathname,
      '/api/v1/business/catalog/products/by-slug/camiseta%2Froja',
    );
  });
});

describe('HanixBusinessClient opciones avanzadas', () => {
  it('propaga userAgent y timeoutMs a signedRequest', async () => {
    const fetchMock = createFetchMock(() => jsonResponse(null));
    const client = new HanixBusinessClient({
      merchantId: MERCHANT_ID,
      apiKey: API_KEY,
      fetch: asFetch(fetchMock),
      userAgent: 'integracion/2.0',
      timeoutMs: 60_000,
    });
    await client.listPaymentOrders();
    const headers = fetchMock.mock.calls[0]!.arguments[1]!
      .headers as Record<string, string>;
    assert.equal(headers['User-Agent'], 'integracion/2.0');
    const signal = fetchMock.mock.calls[0]!.arguments[1]!.signal;
    assert.ok(signal);
  });
});
