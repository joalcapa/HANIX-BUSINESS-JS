import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as sdk from '../src/index.js';

describe('barrel export (index)', () => {
  it('reexporta cliente, constantes HMAC, errores y utilidades', () => {
    assert.equal(typeof sdk.HanixBusinessClient, 'function');
    assert.equal(sdk.HANIX_BUSINESS_API_BASE_URL, 'https://api.hanix.io/api/v1');
    assert.equal(sdk.BUSINESS_MERCHANT_ID_HEADER, 'business-merchant-id');
    assert.equal(sdk.BUSINESS_TIMESTAMP_HEADER, 'business-timestamp');
    assert.equal(sdk.BUSINESS_SIGNATURE_HEADER, 'business-signature');
    assert.equal(typeof sdk.buildBusinessAuthHeaders, 'function');
    assert.equal(typeof sdk.signBusinessPayload, 'function');
    assert.equal(typeof sdk.verifyBusinessPayload, 'function');
    assert.equal(typeof sdk.stableStringify, 'function');
    assert.equal(typeof sdk.HanixBusinessError, 'function');
    assert.equal(typeof sdk.HanixBusinessConfigError, 'function');
    assert.equal(typeof sdk.HanixBusinessNetworkError, 'function');
  });
});
