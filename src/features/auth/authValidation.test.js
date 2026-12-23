import test from 'node:test';
import assert from 'node:assert/strict';
import { adultDateLimit, isAdult, maxAgeDateLimit, validateRegistration } from './authValidation.js';

test('isAdult checks the exact 18th birthday', () => {
  const today = new Date('2026-11-15T17:30:00Z');
  assert.equal(isAdult('2008-11-16', today), true);
  assert.equal(isAdult('2008-11-17', today), false);
  assert.equal(isAdult('2026-02-31', today), false);
  assert.equal(adultDateLimit(new Date('2024-02-29T05:00:00Z')), '2006-02-28');
});

test('validateRegistration enforces phone and bcrypt byte limit', () => {
  const errors = validateRegistration({
    password: `Ab1${'ế'.repeat(24)}`,
    confirmPassword: `Ab1${'ế'.repeat(24)}`,
    dateOfBirth: '1990-01-01',
    phone: 'không hợp lệ',
  }, new Date('2026-11-16T05:00:00Z'));

  assert.ok(errors.password);
  assert.ok(errors.phone);
  assert.equal(errors.dateOfBirth, undefined);
});

test('validateRegistration reports password and age errors', () => {
  const errors = validateRegistration(
    {
      password: 'weak',
      confirmPassword: 'different',
      dateOfBirth: '2010-01-01',
    },
    new Date(2026, 10, 16),
  );

  assert.ok(errors.password);
  assert.ok(errors.confirmPassword);
  assert.ok(errors.dateOfBirth);
});

test('validateRegistration accepts dates from 1900 while preserving the adult limit', () => {
  const values = {
    password: 'Password1',
    confirmPassword: 'Password1',
    phone: '0901234567',
    identityDocument: '123456789012',
  };
  const today = new Date('2026-12-01T03:00:00Z');

  assert.equal(validateRegistration({ ...values, dateOfBirth: '1900-01-01' }, today).dateOfBirth, undefined);
  assert.equal(validateRegistration({ ...values, dateOfBirth: '1899-12-31' }, today).dateOfBirth, 'Ngày sinh không được trước 01/01/1900.');
  assert.equal(validateRegistration({ ...values, dateOfBirth: '2008-12-01' }, today).dateOfBirth, undefined);
  assert.ok(validateRegistration({ ...values, dateOfBirth: '2008-12-02' }, today).dateOfBirth);
});

test('đăng ký kiểm tra số điện thoại và giấy tờ bắt buộc', () => {
  const values = {
    password: 'Password1', confirmPassword: 'Password1', dateOfBirth: '1990-01-01',
    phone: '+84901234567', identityDocument: '123456789012',
  };
  assert.deepEqual(validateRegistration(values), {});
  assert.equal(validateRegistration({ ...values, identityDocument: 'ABC123' }).identityDocument, undefined);
  assert.ok(validateRegistration({ ...values, identityDocument: '' }).identityDocument);
  assert.ok(validateRegistration({ ...values, identityDocument: '12345' }).identityDocument);
  assert.equal(validateRegistration({ ...values, phone: '0901234567' }).phone, undefined);
  assert.ok(validateRegistration({ ...values, phone: '' }).phone);
});

test('validateRegistration rejects age 150 or older', () => {
  const today = new Date('2026-11-16T05:00:00Z');
  assert.equal(maxAgeDateLimit(new Date('2024-02-29T05:00:00Z')), '1874-02-28');

  const tooOld = validateRegistration({
    password: 'Password1',
    confirmPassword: 'Password1',
    dateOfBirth: '1876-11-16',
    phone: '0901234567',
    identityDocument: '123456789012',
  }, today);
  assert.ok(tooOld.dateOfBirth);

  const valid = validateRegistration({
    password: 'Password1',
    confirmPassword: 'Password1',
    dateOfBirth: '1995-05-10',
    phone: '0901234567',
    identityDocument: '123456789012',
  }, today);
  assert.equal(valid.dateOfBirth, undefined);
});

test('validateRegistration enforces optional address max length of 250 chars', () => {
  const today = new Date('2026-11-16T05:00:00Z');
  const base = {
    password: 'Password1',
    confirmPassword: 'Password1',
    dateOfBirth: '1995-05-10',
    phone: '0901234567',
    identityDocument: '123456789012',
  };

  assert.equal(validateRegistration({ ...base, address: '' }, today).address, undefined);
  assert.equal(validateRegistration({ ...base, address: 'a'.repeat(250) }, today).address, undefined);
  assert.ok(validateRegistration({ ...base, address: 'a'.repeat(251) }, today).address);
});
