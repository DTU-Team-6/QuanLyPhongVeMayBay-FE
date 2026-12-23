import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCabinClass,
  formatFlightDirection,
  formatGender,
  formatLocalDate,
  formatLocalDateTime,
  formatPassengerType,
  formatPaymentMethod,
  formatTripType,
  getBookingStatusMeta,
  getFlightStatusMeta,
  getPaymentStatusMeta,
  getTicketStatusMeta,
} from './paymentFormatters.js';

test('formatLocalDate định dạng đúng YYYY-MM-DD sang dd/MM/yyyy và dd/MM/yy', () => {
  assert.equal(formatLocalDate('2026-11-15'), '15/11/2026');
  assert.equal(formatLocalDate('2026-11-15', true), '15/11/26');
  assert.equal(formatLocalDate(null), '—');
  assert.equal(formatLocalDate(''), '—');
  assert.equal(formatLocalDate('invalid-date'), 'invalid-date');
});

test('formatLocalDateTime định dạng đúng chuỗi LocalDateTime', () => {
  assert.equal(formatLocalDateTime('2026-12-20T08:30:00'), '20/12/2026 08:30');
  assert.equal(formatLocalDateTime('2026-12-20 09:05:12'), '20/12/2026 09:05');
  assert.equal(formatLocalDateTime(null), '—');
});

test('getBookingStatusMeta trả về đúng label và class cho từng trạng thái đặt chỗ', () => {
  const choThanhToan = getBookingStatusMeta('CHO_THANH_TOAN');
  assert.equal(choThanhToan.label, 'Chờ thanh toán');
  assert.ok(choThanhToan.badgeClass.includes('text-[#b45309]'));

  const daThanhToan = getBookingStatusMeta('DA_THANH_TOAN');
  assert.equal(daThanhToan.label, 'Đã thanh toán');
  assert.ok(daThanhToan.badgeClass.includes('text-[#15803d]'));

  const daHuy = getBookingStatusMeta('DA_HUY');
  assert.equal(daHuy.label, 'Đã hủy');
  assert.ok(daHuy.badgeClass.includes('text-[#b91c1c]'));

  const unknown = getBookingStatusMeta('UNKNOWN_STATUS');
  assert.equal(unknown.label, 'UNKNOWN_STATUS');
});

test('getTicketStatusMeta, getPaymentStatusMeta và getFlightStatusMeta ánh xạ đầy đủ', () => {
  assert.equal(getTicketStatusMeta('DA_THANH_TOAN').label, 'Đã xuất vé');
  assert.equal(getPaymentStatusMeta('THANH_CONG').label, 'Thành công');
  assert.equal(getPaymentStatusMeta('CHO_XU_LY').label, 'Đang xử lý');
  assert.equal(getFlightStatusMeta('DUNG_GIO').label, 'Đúng giờ');
  assert.equal(getFlightStatusMeta('DELAY').label, 'Hoãn chuyến');
});

test('các helper nhãn chi tiết vé hoạt động đúng', () => {
  assert.equal(formatPaymentMethod('VNPAY'), 'VNPAY');
  assert.equal(formatPaymentMethod('PAYPAL'), 'PayPal');
  assert.equal(formatPaymentMethod('TIEN_MAT'), 'Tiền mặt');
  assert.equal(formatPaymentMethod(null), '—');
  assert.equal(formatCabinClass('PHO_THONG'), 'Phổ thông');
  assert.equal(formatCabinClass('THUONG_GIA'), 'Thương gia');
  assert.equal(formatTripType('KHU_HOI'), 'Khứ hồi');
  assert.equal(formatFlightDirection('CHIEU_VE'), 'Chiều về');
  assert.equal(formatPassengerType('NGUOI_LON'), 'Người lớn');
  assert.equal(formatPassengerType('EM_BE'), 'Em bé');
  assert.equal(formatGender('Nu'), 'Nữ');
});
