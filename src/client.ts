import {
  assertValidApiKey,
  assertValidMerchantId,
} from './auth/hmac.js';
import { signedRequest } from './http/request.js';
import { stableStringify } from './json/stable-stringify.js';
import type {
  Paginated,
  PaymentAttempt,
  PaymentOrder,
} from './types/payment-order.js';
import type { PaymentAttemptWithCheckout } from './types/checkout.js';
import type { MerchantPspGroup } from './types/merchant-payment-settings.js';
import type {
  CreatePaymentAttemptInput,
  CreatePaymentOrderInput,
  ListPaymentOrderAttemptsParams,
  ListPaymentOrdersParams,
} from './types/requests.js';
import type {
  CatalogBulkDeleteResponse,
  CatalogCategoriesResponse,
  CatalogCategoryDirectUploadsResponse,
  CatalogCategoryImagesBulkResponse,
  CatalogCurrenciesResponse,
  CatalogImagesBulkResponse,
  CatalogInventoryAdjustResponse,
  CatalogProduct,
  CatalogProductDirectUploadsResponse,
  CatalogProductsListResponse,
  CatalogProductVariant,
  CatalogVariantsBulkResponse,
} from './types/merchant-catalog.js';
import type {
  CatalogCategoryDirectUploadRequestItem,
  CatalogInventoryAdjustmentInput,
  CatalogProductDirectUploadRequestItem,
  CreateCatalogProductInput,
  ListCatalogProductsParams,
  RegisterCatalogCategoryImageInput,
  RegisterCatalogProductImageInput,
  UpdateCatalogProductInput,
  UpdateCatalogProductVariantInput,
  UpsertCatalogCategoryInput,
  UpsertCatalogVariantInput,
} from './types/catalog-requests.js';

const PAYMENT_ORDERS_PATH = '/business/payment-orders';
const MERCHANT_PAYMENT_SETTINGS_PSP_METHODS_PATH =
  '/business/merchant-payment-settings/psp-methods';
const MERCHANT_CATALOG_PATH = '/business/merchant-catalog';

/** URL base de la Hanix Business API (mismo valor que `merchants_business_api_url`). */
export const HANIX_BUSINESS_API_BASE_URL =
  'https://api.hanix.io/api/v1' as const;

export type HanixBusinessClientOptions = {
  /** UUID del comercio (cabecera business-merchant-id). */
  merchantId: string;
  /**
   * Clave API del comercio (secreto HMAC). No se envía en la solicitud;
   * solo se usa para firmar. Obtenerla en el panel Hanix / GET merchants/me.
   */
  apiKey: string;
  /** Tiempo máximo por solicitud en ms (default 30000). */
  timeoutMs?: number;
  /** Implementación de fetch (útil en tests o entornos sin fetch global). */
  fetch?: typeof fetch;
  /** User-Agent personalizado. */
  userAgent?: string;
};

export class HanixBusinessClient {
  private readonly baseUrl: string;
  private readonly merchantId: string;
  private readonly apiKey: string;
  private readonly timeoutMs: number | undefined;
  private readonly fetchImpl: typeof fetch | undefined;
  private readonly userAgent: string | undefined;

  constructor(options: HanixBusinessClientOptions) {
    this.baseUrl = HANIX_BUSINESS_API_BASE_URL;
    this.merchantId = options.merchantId.trim();
    this.apiKey = options.apiKey;
    this.timeoutMs = options.timeoutMs;
    this.fetchImpl = options.fetch;
    this.userAgent = options.userAgent;

    assertValidMerchantId(this.merchantId);
    assertValidApiKey(this.apiKey);
  }

  /** Crea una orden de pago. */
  createPaymentOrder(
    input: CreatePaymentOrderInput,
  ): Promise<PaymentOrder> {
    const rawBody = stableStringify(input);
    return this.request<PaymentOrder>('POST', PAYMENT_ORDERS_PATH, {
      body: rawBody,
    });
  }

  /** Lista órdenes de pago del comercio autenticado. */
  listPaymentOrders(
    params: ListPaymentOrdersParams = {},
  ): Promise<Paginated<PaymentOrder>> {
    return this.request<Paginated<PaymentOrder>>(
      'GET',
      PAYMENT_ORDERS_PATH,
      { query: params as Record<string, string | number | undefined> },
    );
  }

  /** Obtiene una orden de pago por id. */
  getPaymentOrder(paymentOrderId: string): Promise<PaymentOrder> {
    return this.request<PaymentOrder>(
      'GET',
      `${PAYMENT_ORDERS_PATH}/${encodeURIComponent(paymentOrderId)}`,
    );
  }

  /**
   * Lista métodos PSP del comercio agrupados por PSP
   * (`GET /business/merchant-payment-settings/psp-methods`).
   */
  listMerchantPspMethods(): Promise<MerchantPspGroup[]> {
    return this.request<MerchantPspGroup[]>(
      'GET',
      MERCHANT_PAYMENT_SETTINGS_PSP_METHODS_PATH,
    );
  }

  /** Crea un intento de pago y devuelve datos de checkout del PSP. */
  createPaymentAttempt(
    paymentOrderId: string,
    input: CreatePaymentAttemptInput,
  ): Promise<PaymentAttemptWithCheckout> {
    const rawBody = stableStringify(input);
    return this.request<PaymentAttemptWithCheckout>(
      'POST',
      `${PAYMENT_ORDERS_PATH}/${encodeURIComponent(paymentOrderId)}/attempts`,
      { body: rawBody },
    );
  }

  /** Lista intentos de pago de una orden. */
  listPaymentOrderAttempts(
    paymentOrderId: string,
    params: ListPaymentOrderAttemptsParams = {},
  ): Promise<Paginated<PaymentAttempt>> {
    return this.request<Paginated<PaymentAttempt>>(
      'GET',
      `${PAYMENT_ORDERS_PATH}/${encodeURIComponent(paymentOrderId)}/attempts`,
      { query: params as Record<string, string | number | undefined> },
    );
  }

  /** Monedas disponibles para el catálogo del comercio. */
  listCatalogCurrencies(): Promise<CatalogCurrenciesResponse> {
    return this.request<CatalogCurrenciesResponse>(
      'GET',
      `${MERCHANT_CATALOG_PATH}/currencies`,
    );
  }

  /** Lista categorías del catálogo. */
  listCatalogCategories(): Promise<CatalogCategoriesResponse> {
    return this.request<CatalogCategoriesResponse>(
      'GET',
      `${MERCHANT_CATALOG_PATH}/categories`,
    );
  }

  /** Crea o actualiza categorías en lote. */
  upsertCatalogCategories(
    categories: UpsertCatalogCategoryInput[],
  ): Promise<{ categories: CatalogCategoriesResponse['categories'] }> {
    const rawBody = stableStringify({ categories });
    return this.request('PUT', `${MERCHANT_CATALOG_PATH}/categories/bulk`, {
      body: rawBody,
    });
  }

  /** Elimina categorías en lote. */
  deleteCatalogCategories(ids: string[]): Promise<CatalogBulkDeleteResponse> {
    const rawBody = stableStringify({ ids });
    return this.request('DELETE', `${MERCHANT_CATALOG_PATH}/categories/bulk`, {
      body: rawBody,
    });
  }

  /** Solicita URLs de subida directa para imágenes de categoría. */
  requestCatalogCategoryImageDirectUploads(
    uploads: CatalogCategoryDirectUploadRequestItem[],
  ): Promise<CatalogCategoryDirectUploadsResponse> {
    const rawBody = stableStringify({ uploads });
    return this.request(
      'POST',
      `${MERCHANT_CATALOG_PATH}/categories/images/direct-uploads`,
      { body: rawBody },
    );
  }

  /** Registra imágenes de categoría ya subidas a Cloudflare. */
  registerCatalogCategoryImages(
    images: RegisterCatalogCategoryImageInput[],
  ): Promise<CatalogCategoryImagesBulkResponse> {
    const rawBody = stableStringify({ images });
    return this.request(
      'PUT',
      `${MERCHANT_CATALOG_PATH}/categories/images/bulk`,
      { body: rawBody },
    );
  }

  /** Elimina imágenes de categorías en lote. */
  deleteCatalogCategoryImages(ids: string[]): Promise<CatalogBulkDeleteResponse> {
    const rawBody = stableStringify({ ids });
    return this.request(
      'DELETE',
      `${MERCHANT_CATALOG_PATH}/categories/images/bulk`,
      { body: rawBody },
    );
  }

  /** Crea un producto en el catálogo. */
  createCatalogProduct(
    input: CreateCatalogProductInput,
  ): Promise<CatalogProduct> {
    const rawBody = stableStringify(input);
    return this.request<CatalogProduct>(
      'POST',
      `${MERCHANT_CATALOG_PATH}/products`,
      { body: rawBody },
    );
  }

  /** Lista productos del catálogo. */
  listCatalogProducts(
    params: ListCatalogProductsParams = {},
  ): Promise<CatalogProductsListResponse> {
    const query: Record<string, string | number | undefined> = {};
    if (params.status !== undefined) query.status = params.status;
    if (params.categoryId !== undefined) query.categoryId = params.categoryId;
    const search = params.q?.trim() || params.search?.trim();
    if (search) query.q = search;
    if (params.page !== undefined) query.page = params.page;
    if (params.limit !== undefined) query.limit = params.limit;
    if (params.inStock === true) query.inStock = 'true';
    return this.request<CatalogProductsListResponse>(
      'GET',
      `${MERCHANT_CATALOG_PATH}/products`,
      { query },
    );
  }

  /** Obtiene un producto por id. */
  getCatalogProduct(productId: string): Promise<CatalogProduct> {
    return this.request<CatalogProduct>(
      'GET',
      `${MERCHANT_CATALOG_PATH}/products/${encodeURIComponent(productId)}`,
    );
  }

  /** Actualiza un producto. */
  updateCatalogProduct(
    productId: string,
    input: UpdateCatalogProductInput,
  ): Promise<CatalogProduct> {
    const rawBody = stableStringify(input);
    return this.request<CatalogProduct>(
      'PATCH',
      `${MERCHANT_CATALOG_PATH}/products/${encodeURIComponent(productId)}`,
      { body: rawBody },
    );
  }

  /** Elimina productos en lote. */
  deleteCatalogProducts(ids: string[]): Promise<CatalogBulkDeleteResponse> {
    const rawBody = stableStringify({ ids });
    return this.request('DELETE', `${MERCHANT_CATALOG_PATH}/products/bulk`, {
      body: rawBody,
    });
  }

  /** Actualiza una variante de producto. */
  updateCatalogProductVariant(
    productId: string,
    variantId: string,
    input: UpdateCatalogProductVariantInput,
  ): Promise<CatalogProductVariant> {
    const rawBody = stableStringify(input);
    return this.request<CatalogProductVariant>(
      'PATCH',
      `${MERCHANT_CATALOG_PATH}/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}`,
      { body: rawBody },
    );
  }

  /** Establece el stock en almacén de una variante. */
  setCatalogVariantWarehouseStock(
    productId: string,
    variantId: string,
    warehouseStockQuantity: number,
  ): Promise<CatalogProductVariant> {
    const rawBody = stableStringify({ warehouseStockQuantity });
    return this.request<CatalogProductVariant>(
      'PATCH',
      `${MERCHANT_CATALOG_PATH}/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}/warehouse-stock`,
      { body: rawBody },
    );
  }

  /** Crea o actualiza variantes en lote. */
  upsertCatalogVariants(
    variants: UpsertCatalogVariantInput[],
  ): Promise<CatalogVariantsBulkResponse> {
    const rawBody = stableStringify({ variants });
    return this.request('PUT', `${MERCHANT_CATALOG_PATH}/variants/bulk`, {
      body: rawBody,
    });
  }

  /** Elimina variantes en lote. */
  deleteCatalogVariants(ids: string[]): Promise<CatalogBulkDeleteResponse> {
    const rawBody = stableStringify({ ids });
    return this.request('DELETE', `${MERCHANT_CATALOG_PATH}/variants/bulk`, {
      body: rawBody,
    });
  }

  /** Solicita URLs de subida directa para imágenes de producto. */
  requestCatalogImageDirectUploads(
    uploads: CatalogProductDirectUploadRequestItem[],
  ): Promise<CatalogProductDirectUploadsResponse> {
    const rawBody = stableStringify({ uploads });
    return this.request(
      'POST',
      `${MERCHANT_CATALOG_PATH}/images/direct-uploads`,
      { body: rawBody },
    );
  }

  /** Registra imágenes de producto ya subidas a Cloudflare. */
  registerCatalogImages(
    images: RegisterCatalogProductImageInput[],
  ): Promise<CatalogImagesBulkResponse> {
    const rawBody = stableStringify({ images });
    return this.request('PUT', `${MERCHANT_CATALOG_PATH}/images/bulk`, {
      body: rawBody,
    });
  }

  /** Elimina imágenes de producto en lote. */
  deleteCatalogImages(ids: string[]): Promise<CatalogBulkDeleteResponse> {
    const rawBody = stableStringify({ ids });
    return this.request('DELETE', `${MERCHANT_CATALOG_PATH}/images/bulk`, {
      body: rawBody,
    });
  }

  /** Ajusta inventario de variantes en lote. */
  adjustCatalogInventory(
    adjustments: CatalogInventoryAdjustmentInput[],
  ): Promise<CatalogInventoryAdjustResponse> {
    const rawBody = stableStringify({ adjustments });
    return this.request(
      'POST',
      `${MERCHANT_CATALOG_PATH}/inventory/adjustments/bulk`,
      { body: rawBody },
    );
  }

  private request<T>(
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    extra?: {
      body?: string;
      query?: Record<string, string | number | undefined>;
    },
  ): Promise<T> {
    const requestOptions: Parameters<typeof signedRequest<T>>[0] = {
      baseUrl: this.baseUrl,
      merchantId: this.merchantId,
      apiKey: this.apiKey,
      method,
      path,
    };
    if (extra?.body !== undefined) {
      requestOptions.body = extra.body;
    }
    if (extra?.query !== undefined) {
      requestOptions.query = extra.query;
    }
    if (this.timeoutMs !== undefined) {
      requestOptions.timeoutMs = this.timeoutMs;
    }
    if (this.fetchImpl !== undefined) {
      requestOptions.fetchImpl = this.fetchImpl;
    }
    if (this.userAgent !== undefined) {
      requestOptions.userAgent = this.userAgent;
    }
    return signedRequest<T>(requestOptions);
  }
}
