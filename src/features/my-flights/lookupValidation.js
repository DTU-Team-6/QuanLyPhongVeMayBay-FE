export function validateLookup({ mode = 'maDatCho', maDatCho = '', maVe = '', email = '', soDienThoai = '' }) {
  const errors = {};
  const bookingCode = String(maDatCho ?? '').trim();
  const ticketCode = String(maVe ?? '').trim();
  const mail = String(email ?? '').trim();
  const phone = String(soDienThoai ?? '').trim();

  if (mode === 'maVe') {
    if (!ticketCode || ticketCode.length > 20) {
      errors.maVe = 'Nhập mã vé, tối đa 20 ký tự.';
    }
  } else {
    if (!bookingCode || bookingCode.length > 20) {
      errors.maDatCho = 'Nhập mã đặt chỗ hoặc mã vé, tối đa 20 ký tự.';
    }
  }

  if (!mail || mail.length > 100 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
    errors.email = 'Nhập email hợp lệ, tối đa 100 ký tự.';
  }
  if (!/^\+?[0-9 ]{8,20}$/.test(phone)) {
    errors.soDienThoai = 'Số điện thoại cần 8–20 ký tự, chỉ gồm số, khoảng trắng và dấu + ở đầu.';
  }
  return errors;
}

export function requireFlightLookup(response) {
  if (!response?.data || !Array.isArray(response.data.chuyenBay)) {
    throw new Error('Dữ liệu chuyến bay từ máy chủ không đúng định dạng.');
  }
  return response.data.chuyenBay;
}
