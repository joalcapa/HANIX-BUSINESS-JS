import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { stableStringify } from '../src/json/stable-stringify.js';

describe('stableStringify', () => {
  it('ordena claves de objetos de forma estable', () => {
    assert.equal(
      stableStringify({ z: 1, a: 2, m: 3 }),
      '{"a":2,"m":3,"z":1}',
    );
    assert.equal(
      stableStringify({ m: 3, a: 2, z: 1 }),
      '{"a":2,"m":3,"z":1}',
    );
  });

  it('ordena claves en objetos anidados', () => {
    assert.equal(
      stableStringify({ outer: { z: 1, a: 2 } }),
      '{"outer":{"a":2,"z":1}}',
    );
  });

  it('preserva orden de elementos en arrays', () => {
    assert.equal(stableStringify([3, 1, 2]), '[3,1,2]');
    assert.equal(
      stableStringify([{ b: 2, a: 1 }, { y: 0, x: 9 }]),
      '[{"a":1,"b":2},{"x":9,"y":0}]',
    );
  });

  it('maneja primitivos y null', () => {
    assert.equal(stableStringify(null), 'null');
    assert.equal(stableStringify(true), 'true');
    assert.equal(stableStringify(42), '42');
    assert.equal(stableStringify('hola'), '"hola"');
  });

  it('serializa objeto vacío', () => {
    assert.equal(stableStringify({}), '{}');
  });

  it('omite propiedades undefined (comportamiento JSON estándar)', () => {
    assert.equal(
      stableStringify({ a: 1, b: undefined }),
      '{"a":1}',
    );
  });

  it('serializa metadata anidada típica de createPaymentOrder', () => {
    const body = stableStringify({
      merchant_reference: 'ref-1',
      amount_in_cents: 100,
      currency_id: '00000000-0000-4000-8000-000000000001',
      country_id: '00000000-0000-4000-8000-000000000002',
      metadata: { tier: 'pro', tags: ['a', 'b'] },
    });
    assert.equal(
      body,
      '{"amount_in_cents":100,"country_id":"00000000-0000-4000-8000-000000000002","currency_id":"00000000-0000-4000-8000-000000000001","merchant_reference":"ref-1","metadata":{"tags":["a","b"],"tier":"pro"}}',
    );
  });
});
