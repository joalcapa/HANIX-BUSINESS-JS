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
import type { MerchantPspGroup } from './types/merchant-payment-settings.js';
import type {
  CreatePaymentOrderInput,
  ListPaymentOrderAttemptsParams,
  ListPaymentOrdersParams,
} from './types/requests.js';

const PAYMENT_ORDERS_PATH = '/business/payment-orders';
const MERCHANT_PAYMENT_SETTINGS_PSP_METHODS_PATH =
  '/business/merchant-payment-settings/psp-methods';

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

  private request<T>(
    method: 'GET' | 'POST',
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
