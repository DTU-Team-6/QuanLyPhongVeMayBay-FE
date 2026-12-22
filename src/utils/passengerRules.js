/**
 * Quy tắc số lượng hành khách cho một lần đặt chỗ.
 *
 * Nguồn chuẩn là Backend (DatChoService.create + BookingRequest):
 * - Người lớn tối thiểu 1.
 * - Số em bé không vượt quá số người lớn (mỗi người lớn kèm tối đa 1 em bé).
 * - Tổng hành khách (người lớn + trẻ em + em bé) tối đa 9 trong một lần đặt.
 *
 * Các bộ chọn khách ở FE phải dùng chung quy tắc này để không cho người dùng
 * chọn tổ hợp mà Backend sẽ từ chối.
 */
export const MIN_NGUOI_LON = 1;
export const MAX_TONG_KHACH = 9;

/**
 * Tổng số hành khách của một tổ hợp lựa chọn.
 * @param {{ soNguoiLon?: number, soTreEm?: number, soEmBe?: number }} counts
 * @returns {number}
 */
export function tongSoKhach({ soNguoiLon = 0, soTreEm = 0, soEmBe = 0 } = {}) {
  return (Number(soNguoiLon) || 0) + (Number(soTreEm) || 0) + (Number(soEmBe) || 0);
}

/**
 * Tính trạng thái bật/tắt của các nút tăng/giảm cho từng loại hành khách.
 * @param {{ soNguoiLon?: number, soTreEm?: number, soEmBe?: number }} counts
 */
export function tinhGioiHanKhach(counts = {}) {
  const soNguoiLon = Number(counts.soNguoiLon) || 0;
  const soTreEm = Number(counts.soTreEm) || 0;
  const soEmBe = Number(counts.soEmBe) || 0;
  const tong = soNguoiLon + soTreEm + soEmBe;
  const conCho = tong < MAX_TONG_KHACH;

  return {
    tong,
    conCho,
    // Tăng loại nào cũng chỉ được khi tổng chưa chạm trần.
    tangNguoiLon: conCho,
    tangTreEm: conCho,
    // Em bé thêm điều kiện không vượt quá số người lớn.
    tangEmBe: conCho && soEmBe < soNguoiLon,
    // Giảm người lớn phải giữ tối thiểu 1 và không để em bé nhiều hơn người lớn.
    giamNguoiLon: soNguoiLon > Math.max(MIN_NGUOI_LON, soEmBe),
    giamTreEm: soTreEm > 0,
    giamEmBe: soEmBe > 0,
  };
}

export default tinhGioiHanKhach;
