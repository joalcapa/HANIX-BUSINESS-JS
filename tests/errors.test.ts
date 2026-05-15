import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  HanixBusinessConfigError,
  HanixBusinessError,
  HanixBusinessNetworkError,
} from '../src/errors.js';

describe('HanixBusinessError', () => {
  it('expone status, message y body opcional', () => {
    const error = new HanixBusinessError('Conflicto', 409, {
      message: 'Conflicto',
      statusCode: 409,
    });
    assert.equal(error.name, 'HanixBusinessError');
    assert.equal(error.message, 'Conflicto');
    assert.equal(error.status, 409);
    assert.deepEqual(error.body, { message: 'Conflicto', statusCode: 409 });
  });

  it('permite body undefined', () => {
    const error = new HanixBusinessError('Error', 500);
    assert.equal(error.body, undefined);
  });
});

describe('HanixBusinessConfigError', () => {
  it('identifica errores de configuración del cliente', () => {
    const error = new HanixBusinessConfigError('config inválida');
    assert.equal(error.name, 'HanixBusinessConfigError');
    assert.equal(error.message, 'config inválida');
  });
});

describe('HanixBusinessNetworkError', () => {
  it('envuelve la causa original', () => {
    const cause = new TypeError('fetch failed');
    const error = new HanixBusinessNetworkError('red', cause);
    assert.equal(error.name, 'HanixBusinessNetworkError');
    assert.equal(error.message, 'red');
    assert.equal(error.cause, cause);
  });
});
