import { isAdult } from '../auth/authValidation.js';
import { validateIdentityDocument, validateInternationalPhone } from '../../utils/contactValidation.js';

export function validateCustomerBirthDate(date, today = new Date()) {
  if (!date) return 'Vui lòng nhập ngày sinh.';
  return isAdult(date, today) ? '' : 'Khách hàng phải đủ 18 tuổi.';
}

export function validateCustomerField(field) {
  const { name, validity, value } = field;
  if (name === 'ngaySinh') {
    if (validity.badInput) return 'Ngày sinh không hợp lệ.';
    return validateCustomerBirthDate(value);
  }
  if (name === 'soDienThoai') return validateInternationalPhone(value);
  if (name === 'cmndPassport') return validateIdentityDocument(value, field.form?.elements.namedItem('identityType')?.value);
  if (validity.valueMissing) {
    return {
      hoTen: 'Vui lòng nhập họ tên.',
      email: 'Vui lòng nhập email.',
      gioiTinh: 'Vui lòng chọn giới tính.',
    }[name] || 'Vui lòng nhập thông tin này.';
  }
  if (validity.typeMismatch) return 'Email không hợp lệ.';
  if (validity.patternMismatch) return 'Số điện thoại gồm 8–20 chữ số, khoảng trắng và có thể bắt đầu bằng dấu +.';
  if (!validity.valid) return 'Thông tin không hợp lệ.';
  return '';
}

export function buildCustomerPayload(values, customer = null) {
  const optional = (value) => value?.trim() || null;
  const payload = {
    hoTen: values.hoTen.trim(),
    email: values.email.trim(),
    gioiTinh: values.gioiTinh,
    soDienThoai: optional(values.soDienThoai),
    ngaySinh: optional(values.ngaySinh),
    cmndPassport: optional(values.cmndPassport),
  };

  if (customer) {
    if (!Object.hasOwn(customer, 'diaChi') || typeof customer.quocTich !== 'string' || !customer.quocTich.trim()
      || typeof customer.xepHang !== 'string' || !customer.xepHang.trim()
      || !Number.isInteger(customer.diemTichLuy) || customer.diemTichLuy < 0) {
      throw new Error('Backend chưa trả đủ thông tin hồ sơ khách hàng để cập nhật.');
    }
    payload.diaChi = customer.diaChi;
    payload.quocTich = customer.quocTich;
    payload.xepHang = customer.xepHang;
    payload.diemTichLuy = customer.diemTichLuy;
  }
  return payload;
}
