import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  assertValidApiKey,
  assertValidMerchantId,
  buildBusinessAuthHeaders,
  BUSINESS_MERCHANT_ID_HEADER,
  BUSINESS_SIGNATURE_HEADER,
  BUSINESS_TIMESTAMP_HEADER,
  signBusinessPayload,
  verifyBusinessPayload,
} from '../src/auth/hmac.js';
import { API_KEY, MERCHANT_ID } from './helpers.js';

describe('signBusinessPayload / verifyBusinessPayload', () => {
  it('coincide con el vector del servidor Hanix', () => {
    const secret = 'hx_live_00000000-0000-4000-8000-000000000001';
    const timestamp = '1715779200';
    const rawBody = '{"merchant_reference":"a"}';
    const sig = signBusinessPayload(secret, timestamp, rawBody);
    assert.equal(verifyBusinessPayload(secret, timestamp, rawBody, sig), true);
    assert.equal(verifyBusinessPayload(secret, timestamp, rawBody, 'deadbeef'), false);
  });

  it('firma cuerpo vacío (GET)', () => {
    const timestamp = '1715779200';
    const sig = signBusinessPayload(API_KEY, timestamp, '');
    assert.equal(verifyBusinessPayload(API_KEY, timestamp, '', sig), true);
    assert.notEqual(
      signBusinessPayload(API_KEY, timestamp, '{"a":1}'),
      sig,
    );
  });

  it('rechaza firma con longitud hex distinta (timing-safe)', () => {
    const timestamp = '1715779200';
    const sig = signBusinessPayload(API_KEY, timestamp, '');
    assert.equal(verifyBusinessPayload(API_KEY, timestamp, '', sig.slice(0, -2)), false);
    assert.equal(verifyBusinessPayload(API_KEY, timestamp, '', 'zz'), false);
  });

  it('acepta firma con espacios alrededor (trim)', () => {
    const timestamp = '1715779200';
    const sig = signBusinessPayload(API_KEY, timestamp, 'body');
    assert.equal(verifyBusinessPayload(API_KEY, timestamp, 'body', `  ${sig}  `), true);
  });

  it('falla si cambia apiKey, timestamp o cuerpo', () => {
    const timestamp = '1715779200';
    const rawBody = '{"x":1}';
    const sig = signBusinessPayload(API_KEY, timestamp, rawBody);
    assert.equal(verifyBusinessPayload('other-key-012345678901234', timestamp, rawBody, sig), false);
    assert.equal(verifyBusinessPayload(API_KEY, '1715779201', rawBody, sig), false);
    assert.equal(verifyBusinessPayload(API_KEY, timestamp, '{"x":2}', sig), false);
  });
});

describe('assertValidMerchantId', () => {
  it('acepta UUID v4 válido (mayúsculas y minúsculas)', () => {
    assert.doesNotThrow(() => assertValidMerchantId(MERCHANT_ID));
    assert.doesNotThrow(() =>
      assertValidMerchantId('A1B2C3D4-E5F6-4789-A012-3456789ABCDE'),
    );
  });

  it('rechaza UUID inválidos', () => {
    const invalid = [
      '',
      'not-a-uuid',
      '00000000-0000-0000-0000-000000000000',
      '00000000-0000-6000-8000-000000000001',
      '00000000-0000-4000-c000-000000000001',
      '00000000-0000-4000-8000-00000000000g',
    ];
    for (const id of invalid) {
      assert.throws(() => assertValidMerchantId(id), /UUID válido/);
    }
  });
});

describe('assertValidApiKey', () => {
  it('acepta claves con al menos 16 caracteres no vacíos tras trim', () => {
    assert.doesNotThrow(() => assertValidApiKey(API_KEY));
    assert.doesNotThrow(() => assertValidApiKey('  ' + API_KEY + '  '));
  });

  it('rechaza claves cortas o no string', () => {
    assert.throws(() => assertValidApiKey('short'), /apiKey inválida/);
    assert.throws(() => assertValidApiKey('               '), /apiKey inválida/);
    assert.throws(() => assertValidApiKey(''), /apiKey inválida/);
  });
});

describe('buildBusinessAuthHeaders', () => {
  it('expone las tres cabeceras Business API', () => {
    const headers = buildBusinessAuthHeaders({
      merchantId: MERCHANT_ID,
      apiKey: API_KEY,
      rawBody: '',
      timestamp: 1715779200,
    });
    assert.equal(headers[BUSINESS_MERCHANT_ID_HEADER], MERCHANT_ID);
    assert.equal(headers[BUSINESS_TIMESTAMP_HEADER], '1715779200');
    const signature = headers[BUSINESS_SIGNATURE_HEADER]!;
    assert.match(signature, /^[a-f0-9]{64}$/);
    assert.equal(signature, signBusinessPayload(API_KEY, '1715779200', ''));
  });

  it('genera timestamp actual si no se pasa', () => {
    const before = Math.floor(Date.now() / 1000);
    const headers = buildBusinessAuthHeaders({
      merchantId: MERCHANT_ID,
      apiKey: API_KEY,
      rawBody: '',
    });
    const after = Math.floor(Date.now() / 1000);
    const ts = Number(headers[BUSINESS_TIMESTAMP_HEADER]);
    assert.ok(ts >= before && ts <= after);
  });

  it('valida merchantId y apiKey antes de firmar', () => {
    assert.throws(
      () =>
        buildBusinessAuthHeaders({
          merchantId: 'bad',
          apiKey: API_KEY,
          rawBody: '',
        }),
      /UUID válido/,
    );
    assert.throws(
      () =>
        buildBusinessAuthHeaders({
          merchantId: MERCHANT_ID,
          apiKey: 'x',
          rawBody: '',
        }),
      /apiKey inválida/,
    );
  });
});
