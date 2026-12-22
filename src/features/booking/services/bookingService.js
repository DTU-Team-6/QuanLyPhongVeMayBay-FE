import apiClient from '../../../services/apiClient';

export function newBookingRequestId() {
  if (crypto.randomUUID) return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/**
 * Service đặt chỗ và thông tin hành khách (6.4.8)
 * Khớp DatChoController: POST /api/v1/dat-cho
 */
export const bookingService = {
  /**
   * Tạo đơn đặt chỗ và lưu thông tin hành khách
   * @param {Object} bookingData - Payload khớp BookingRequest của BE:
   * {
   *   hangVeId: number,
   *   emailNguoiDat: string,
   *   soDienThoaiNguoiDat: string,
   *   hoTenNguoiDat: string,
   *   soNguoiLon: number,
   *   soTreEm: number,
   *   soEmBe: number,
   *   hanhKhach: Array<{
   *     hoTen: string,
   *     ngaySinh: string (YYYY-MM-DD),
   *     gioiTinh: 'Nam' | 'Nu' | 'Khac',
   *     email: string,
   *     soDienThoai: string,
   *     cmndPassport?: string,
   *     loaiHanhKhach: 'NGUOI_LON' | 'TRE_EM' | 'EM_BE'
   *   }>
   * }
   * @returns {Promise<Object>} BookingResponse { id, maDatCho, tongGiaBan, trangThai, soHanhKhach }
   */
  async createBooking(bookingData, maYeuCau) {
    const query = maYeuCau ? `?${new URLSearchParams({ maYeuCau })}` : '';
    const res = await apiClient(`/dat-cho${query}`, {
      method: 'POST',
      body: JSON.stringify(bookingData),
    });
    return res?.data;
  },

  async createRoundTrip(chieuDi, hangVeChieuVeId, maYeuCau) {
    const res = await apiClient('/dat-cho/khu-hoi/thanh-toan-chung', {
      method: 'POST',
      body: JSON.stringify({ chieuDi, hangVeChieuVeId, maYeuCau }),
    });
    return res?.data;
  },

  /**
   * Lấy danh sách gói hành lý bổ sung (hiện tại hành lý xách tay và ký gửi đã tính trong hạng vé)
   * @returns {Promise<Array>} Danh sách BaggageOption rỗng
   */
  async getBaggageOptions() {
    return [];
  },
};

export default bookingService;
