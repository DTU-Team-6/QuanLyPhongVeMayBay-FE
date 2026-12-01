import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCustomerPayload } from './customerForm.js';

const values = {
  hoTen: ' Nguyễn A ', email: ' a@example.com ', gioiTinh: 'Nam',
  soDienThoai: ' ', ngaySinh: '', cmndPassport: ' 123 ',
};

test('thêm khách hàng gửi đúng trường và để Backend đặt giá trị mặc định', () => {
  assert.deepEqual(buildCustomerPayload(values), {
    hoTen: 'Nguyễn A', email: 'a@example.com', gioiTinh: 'Nam',
    soDienThoai: null, ngaySinh: null, cmndPassport: '123',
  });
});

test('sửa khách hàng giữ nguyên các trường không có trên biểu mẫu', () => {
  const customer = { diaChi: 'Đà Nẵng', quocTich: 'Pháp', xepHang: 'Silver', diemTichLuy: 250 };
  assert.deepEqual(buildCustomerPayload(values, customer), { ...buildCustomerPayload(values), ...customer });
  assert.throws(() => buildCustomerPayload(values, { ...customer, diemTichLuy: null }), /chưa trả đủ/);
  assert.throws(() => buildCustomerPayload(values, { quocTich: 'Pháp', xepHang: 'Silver', diemTichLuy: 0 }), /chưa trả đủ/);
  assert.equal(buildCustomerPayload(values, { ...customer, diaChi: null }).diaChi, null);
});
