import test from 'node:test';
import assert from 'node:assert/strict';
import { validateIdentityDocument, validateInternationalPhone } from './contactValidation.js';

test('kiểm tra số Việt Nam, quốc tế và trường tùy chọn', () => {
  assert.equal(validateInternationalPhone('0987654321'), '');
  assert.equal(validateInternationalPhone('+84901234567'), '');
  assert.equal(validateInternationalPhone('+6591234567'), '');
  assert.equal(validateInternationalPhone('+123456789012345'), '');
  assert.equal(validateInternationalPhone('+84 987 654 321'), '');
  assert.equal(validateInternationalPhone('098 765 4321'), '');
  assert.equal(validateInternationalPhone('+123 456 789 012 345'), '');
  assert.ok(validateInternationalPhone('+1234567890123456'));
  assert.ok(validateInternationalPhone('+012345678'));
  assert.ok(validateInternationalPhone('+ 84987654321'));
  assert.ok(validateInternationalPhone('12345'));
  assert.ok(validateInternationalPhone('0987'));
  assert.ok(validateInternationalPhone('+84\t987654321'));
  assert.ok(validateInternationalPhone('+1    234   567   890'));
  assert.equal(validateInternationalPhone(''), '');
  assert.equal(validateInternationalPhone('', true), 'Vui lòng nhập số điện thoại.');
  assert.ok(validateInternationalPhone('  ', true));
});

test('giấy tờ tùy chọn hoặc bắt buộc gồm 6–20 chữ và số', () => {
  for (const value of ['123456', '  A1234567  ', 'A'.repeat(20)]) {
    assert.equal(validateIdentityDocument(value), '', value);
  }
  for (const value of ['12345', 'AB 1234', 'A-12345', 'A'.repeat(21)]) {
    assert.ok(validateIdentityDocument(value), value);
  }
  assert.equal(validateIdentityDocument(''), '');
  assert.equal(validateIdentityDocument('', true), 'Vui lòng nhập CCCD / Hộ chiếu.');
});
