import test from 'node:test';
import assert from 'node:assert/strict';
import { validateIdentityDocument, validateInternationalPhone } from './contactValidation.js';

test('kiểm tra số quốc tế và trường tùy chọn', () => {
  assert.equal(validateInternationalPhone('+84901234567'), '');
  assert.equal(validateInternationalPhone('+123456789012345'), '');
  assert.ok(validateInternationalPhone('+1234567890123456'));
  assert.ok(validateInternationalPhone('+012345678'));
  assert.ok(validateInternationalPhone('0901234567'));
  assert.ok(validateInternationalPhone('+84 901234567'));
  assert.equal(validateInternationalPhone(''), '');
  assert.ok(validateInternationalPhone('', true));
});

test('kiểm tra giấy tờ theo loại và không đoán loại giấy tờ cũ', () => {
  assert.equal(validateIdentityDocument('123456789', 'CMND'), '');
  assert.equal(validateIdentityDocument('123456789012', 'CCCD'), '');
  assert.equal(validateIdentityDocument('A1234567', 'PASSPORT'), '');
  assert.equal(validateIdentityDocument('1234567', 'PASSPORT'), '');
  assert.ok(validateIdentityDocument('12345678', 'CMND'));
  assert.ok(validateIdentityDocument('123456789', 'CCCD'));
  assert.ok(validateIdentityDocument('A-123', 'PASSPORT'));
  assert.ok(validateIdentityDocument('A'.repeat(21), 'PASSPORT'));
  assert.ok(validateIdentityDocument('123456789', ''));
  assert.equal(validateIdentityDocument('', ''), '');
  assert.ok(validateIdentityDocument('', '', true));
});
