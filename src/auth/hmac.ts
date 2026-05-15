import { createHmac, timingSafeEqual } from 'node:crypto';

export const BUSINESS_MERCHANT_ID_HEADER = 'business-merchant-id';
export const BUSINESS_TIMESTAMP_HEADER = 'business-timestamp';
export const BUSINESS_SIGNATURE_HEADER = 'business-signature';

const MERCHANT_ID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function assertValidMerchantId(merchantId: string): void {
  if (!MERCHANT_ID_RE.test(merchantId)) {
    throw new Error('merchantId debe ser un UUID válido');
  }
}

export function assertValidApiKey(apiKey: string): void {
  if (typeof apiKey !== 'string' || apiKey.trim().length < 16) {
    throw new Error('apiKey inválida');
  }
}

export function signBusinessPayload(
  apiKey: string,
  timestamp: string,
  rawBody: string,
): string {
  const payload = `${timestamp}${rawBody}`;
  return createHmac('sha256', apiKey).update(payload, 'utf8').digest('hex');
}

/** Solo para pruebas o verificación local; el servidor valida la firma. */
export function verifyBusinessPayload(
  apiKey: string,
  timestamp: string,
  rawBody: string,
  signature: string,
): boolean {
  const expected = signBusinessPayload(apiKey, timestamp, rawBody);
  const a = Buffer.from(expected, 'hex');
  const b = Buffer.from(signature.trim(), 'hex');
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}

export function buildBusinessAuthHeaders(input: {
  merchantId: string;
  apiKey: string;
  rawBody: string;
  timestamp?: number;
}): Record<string, string> {
  assertValidMerchantId(input.merchantId);
  assertValidApiKey(input.apiKey);

  const timestamp = String(
    input.timestamp ?? Math.floor(Date.now() / 1000),
  );
  const signature = signBusinessPayload(
    input.apiKey,
    timestamp,
    input.rawBody,
  );

  return {
    [BUSINESS_MERCHANT_ID_HEADER]: input.merchantId,
    [BUSINESS_TIMESTAMP_HEADER]: timestamp,
    [BUSINESS_SIGNATURE_HEADER]: signature,
  };
}
