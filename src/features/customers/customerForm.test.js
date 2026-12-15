import test from 'node:test';
import assert from 'node:assert/strict';
import { buildCustomerPayload, validateCustomerBirthDate, validateCustomerField } from './customerForm.js';

const values = {
  hoTen: ' Nguyễn A ', email: ' a@example.com ', gioiTinh: 'Nam',
  soDienThoai: ' ', ngaySinh: '1990-01-02', cmndPassport: ' 123 ',
};

test('ngày sinh bắt buộc và khách hàng phải đủ 18 tuổi theo giờ Việt Nam', () => {
  const now = new Date('2026-11-15T17:30:00Z');
  assert.equal(validateCustomerBirthDate('', now), 'Vui lòng nhập ngày sinh.');
  assert.equal(validateCustomerBirthDate('2008-11-17', now), 'Khách hàng phải đủ 18 tuổi.');
  assert.equal(validateCustomerBirthDate('2008-11-16', now), '');
});

test('thông báo lỗi hiển thị theo trạng thái hợp lệ của từng trường', () => {
  const field = (name, value, validity) => ({ name, value, validity });
  assert.equal(validateCustomerField(field('hoTen', '', { valueMissing: true })), 'Vui lòng nhập họ tên.');
  assert.equal(validateCustomerField(field('gioiTinh', '', { valueMissing: true })), 'Vui lòng chọn giới tính.');
  assert.equal(validateCustomerField(field('email', '', { valueMissing: true })), 'Vui lòng nhập email.');
  assert.equal(validateCustomerField(field('email', 'sai', { typeMismatch: true })), 'Email không hợp lệ.');
  assert.match(validateCustomerField(field('soDienThoai', '123', { patternMismatch: true })), /8–15/);
  assert.equal(validateCustomerField(field('soDienThoai', '', { valid: true })), '');
  assert.equal(validateCustomerField(field('ngaySinh', '', { badInput: true })), 'Ngày sinh không hợp lệ.');
  assert.equal(validateCustomerField(field('ngaySinh', '', { valueMissing: true })), 'Vui lòng nhập ngày sinh.');
});

test('biểu mẫu khách hàng kiểm tra loại giấy tờ được chọn', () => {
  const field = {
    name: 'cmndPassport',
    value: '123456789',
    validity: { valid: true },
    form: { elements: { namedItem: () => ({ value: 'CCCD' }) } },
  };
  assert.match(validateCustomerField(field), /12 chữ số/);
  field.form.elements.namedItem = () => ({ value: 'CMND' });
  assert.equal(validateCustomerField(field), '');
});

test('thêm khách hàng gửi đúng trường và để Backend đặt giá trị mặc định', () => {
  assert.deepEqual(buildCustomerPayload(values), {
    hoTen: 'Nguyễn A', email: 'a@example.com', gioiTinh: 'Nam',
    soDienThoai: null, ngaySinh: '1990-01-02', cmndPassport: '123',
  });
});

test('sửa khách hàng giữ nguyên các trường không có trên biểu mẫu', () => {
  const customer = { diaChi: 'Đà Nẵng', quocTich: 'Pháp', xepHang: 'Silver', diemTichLuy: 250 };
  assert.deepEqual(buildCustomerPayload(values, customer), { ...buildCustomerPayload(values), ...customer });
  assert.throws(() => buildCustomerPayload(values, { ...customer, diemTichLuy: null }), /chưa trả đủ/);
  assert.throws(() => buildCustomerPayload(values, { quocTich: 'Pháp', xepHang: 'Silver', diemTichLuy: 0 }), /chưa trả đủ/);
  assert.equal(buildCustomerPayload(values, { ...customer, diaChi: null }).diaChi, null);
});
