import test from 'node:test';
import assert from 'node:assert/strict';
import { validateLookup, requireFlightLookup } from './lookupValidation.js';

test('tra cứu bằng mã đặt chỗ cần đủ ba thông tin hợp lệ', () => {
  assert.deepEqual(validateLookup({ maDatCho: 'MH002', email: 'a@example.com', soDienThoai: '0935847238' }), {});
  const errors = validateLookup({ maDatCho: '', email: 'sai', soDienThoai: '123' });
  assert.deepEqual(Object.keys(errors).sort(), ['email', 'maDatCho', 'soDienThoai']);
  assert.ok(validateLookup({ maDatCho: 'A'.repeat(21), email: 'a@example.com', soDienThoai: '0935847238' }).maDatCho);
});

test('tra cứu bằng mã vé hỗ trợ tới 20 ký tự không cần mã đặt chỗ', () => {
  assert.deepEqual(validateLookup({ mode: 'maVe', maVe: 'VE1234ABCD', email: 'a@example.com', soDienThoai: '0935847238' }), {});
  const emptyError = validateLookup({ mode: 'maVe', maVe: '   ', email: 'a@example.com', soDienThoai: '0935847238' });
  assert.ok(emptyError.maVe);
  assert.equal(emptyError.maDatCho, undefined);
  const longError = validateLookup({ mode: 'maVe', maVe: 'V'.repeat(21), email: 'a@example.com', soDienThoai: '0935847238' });
  assert.ok(longError.maVe);
});

test('không hiển thị kết quả sai hợp đồng như dữ liệu thật', () => {
  assert.throws(() => requireFlightLookup({ data: {} }));
  assert.deepEqual(requireFlightLookup({ data: { chuyenBay: [] } }), []);
});
