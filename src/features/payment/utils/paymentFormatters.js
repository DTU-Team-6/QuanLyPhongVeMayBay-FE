/**
 * Định dạng ngày LocalDate (YYYY-MM-DD) sang dd/MM/yyyy hoặc dd/MM/yy
 */
export function formatLocalDate(dateStr, shortYear = false) {
  if (!dateStr) return '—';
  const match = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return dateStr;
  const [, yyyy, mm, dd] = match;
  return shortYear ? `${dd}/${mm}/${yyyy.slice(2)}` : `${dd}/${mm}/${yyyy}`;
}

/**
 * Định dạng ngày giờ LocalDateTime (YYYY-MM-DDTHH:mm:ss) sang dd/MM/yyyy HH:mm
 */
export function formatLocalDateTime(dateTimeStr) {
  if (!dateTimeStr) return '—';
  const match = String(dateTimeStr).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (!match) return String(dateTimeStr);
  const [, yyyy, mm, dd, hh, min] = match;
  return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
}

/**
 * Định dạng Instant ISO-8601 sang giờ Việt Nam (dd/MM/yyyy HH:mm)
 */
export function formatInstantVietnam(isoStr) {
  if (!isoStr) return '—';
  try {
    const date = new Date(isoStr);
    if (Number.isNaN(date.getTime())) return String(isoStr);
    return new Intl.DateTimeFormat('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Asia/Ho_Chi_Minh',
    }).format(date);
  } catch {
    return String(isoStr);
  }
}

/**
 * Thông tin hiển thị cho trạng thái đặt chỗ từ BE (TrangThaiDatCho)
 */
export const BOOKING_STATUS_META = {
  CHO_THANH_TOAN: {
    label: 'Chờ thanh toán',
    badgeClass: 'bg-[#fef3c7] text-[#b45309]',
  },
  DA_THANH_TOAN: {
    label: 'Đã thanh toán',
    badgeClass: 'bg-[#dcfce7] text-[#15803d]',
  },
  DA_HUY: {
    label: 'Đã hủy',
    badgeClass: 'bg-[#fee2e2] text-[#b91c1c]',
  },
};

export function getBookingStatusMeta(trangThai) {
  return (
    BOOKING_STATUS_META[trangThai] || {
      label: trangThai || 'Không rõ',
      badgeClass: 'bg-[#f1f5f9] text-[#475569]',
    }
  );
}

/**
 * Thông tin hiển thị cho trạng thái vé từ BE (TrangThaiVe)
 */
export const TICKET_STATUS_META = {
  CHO_THANH_TOAN: {
    label: 'Chờ thanh toán',
    badgeClass: 'bg-[#fef3c7] text-[#b45309]',
  },
  DA_THANH_TOAN: {
    label: 'Đã xuất vé',
    badgeClass: 'bg-[#dcfce7] text-[#15803d]',
  },
  DA_HUY: {
    label: 'Đã hủy',
    badgeClass: 'bg-[#fee2e2] text-[#b91c1c]',
  },
};

export function getTicketStatusMeta(trangThai) {
  return (
    TICKET_STATUS_META[trangThai] || {
      label: trangThai || 'Không rõ',
      badgeClass: 'bg-[#f1f5f9] text-[#475569]',
    }
  );
}

/**
 * Thông tin hiển thị cho trạng thái giao dịch thanh toán (TrangThaiThanhToan)
 */
export const PAYMENT_STATUS_META = {
  CHO_XU_LY: {
    label: 'Đang xử lý',
    badgeClass: 'bg-[#fef3c7] text-[#b45309]',
  },
  THANH_CONG: {
    label: 'Thành công',
    badgeClass: 'bg-[#dcfce7] text-[#15803d]',
  },
  THAT_BAI: {
    label: 'Thất bại',
    badgeClass: 'bg-[#fee2e2] text-[#b91c1c]',
  },
  HOAN_TIEN: {
    label: 'Đã hoàn tiền',
    badgeClass: 'bg-[#e0f2fe] text-[#0369a1]',
  },
};

export function getPaymentStatusMeta(trangThai) {
  return (
    PAYMENT_STATUS_META[trangThai] || {
      label: trangThai || 'Không rõ',
      badgeClass: 'bg-[#f1f5f9] text-[#475569]',
    }
  );
}

/**
 * Trạng thái chuyến bay
 */
export const FLIGHT_STATUS_META = {
  DUNG_GIO: {
    label: 'Đúng giờ',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
  DELAY: {
    label: 'Hoãn chuyến',
    badgeClass: 'bg-amber-50 text-amber-700',
  },
  DA_HUY: {
    label: 'Đã hủy',
    badgeClass: 'bg-rose-50 text-rose-700',
  },
};

export function getFlightStatusMeta(trangThai) {
  return (
    FLIGHT_STATUS_META[trangThai] || {
      label: trangThai || 'Chưa cập nhật',
      badgeClass: 'bg-slate-100 text-slate-600',
    }
  );
}

/**
 * Nhãn phương thức thanh toán
 */
export function formatPaymentMethod(method) {
  switch (method) {
    case 'VNPAY':
      return 'VNPAY';
    case 'PAYPAL':
      return 'PayPal';
    case 'TIEN_MAT':
      return 'Tiền mặt';
    case 'MOMO':
      return 'MoMo';
    case 'THE_NOI_DIA':
      return 'Thẻ nội địa';
    default:
      return method || '—';
  }
}

export function formatCabinClass(loaiKhoang) {
  switch (loaiKhoang) {
    case 'PHO_THONG':
      return 'Phổ thông';
    case 'THUONG_GIA':
      return 'Thương gia';
    default:
      return loaiKhoang || '—';
  }
}

export function formatTripType(loaiChuyenBay) {
  switch (loaiChuyenBay) {
    case 'KHU_HOI':
      return 'Khứ hồi';
    case 'MOT_CHIEU':
      return 'Một chiều';
    default:
      return loaiChuyenBay || '—';
  }
}

export function formatFlightDirection(chieuBay) {
  switch (chieuBay) {
    case 'CHIEU_DI':
      return 'Chiều đi';
    case 'CHIEU_VE':
      return 'Chiều về';
    default:
      return chieuBay || 'Chặng bay';
  }
}

export function formatPassengerType(loaiHanhKhach) {
  switch (loaiHanhKhach) {
    case 'NGUOI_LON':
      return 'Người lớn';
    case 'TRE_EM':
      return 'Trẻ em';
    case 'EM_BE':
      return 'Em bé';
    default:
      return loaiHanhKhach || 'Hành khách';
  }
}

export function formatGender(gioiTinh) {
  switch (gioiTinh) {
    case 'Nam':
      return 'Nam';
    case 'Nu':
      return 'Nữ';
    case 'Khac':
      return 'Khác';
    default:
      return gioiTinh || '—';
  }
}
