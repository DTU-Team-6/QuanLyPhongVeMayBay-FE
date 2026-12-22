import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Loading from '../../../components/common/Loading';
import { useAuth } from '../../../context/AuthContext';
import { ApiError } from '../../../services/apiClient';
import { formatCurrency, formatDate, formatDuration, formatTime } from '../../../utils/formatters';
import paymentService from '../services/paymentService';
import {
  formatCabinClass,
  formatFlightDirection,
  formatGender,
  formatInstantVietnam,
  formatLocalDate,
  formatLocalDateTime,
  formatPassengerType,
  formatPaymentMethod,
  formatTripType,
  getBookingStatusMeta,
  getFlightStatusMeta,
  getPaymentStatusMeta,
  getTicketStatusMeta,
} from '../utils/paymentFormatters';

/**
 * Modal xem chi tiết đơn đặt chỗ và từng vé đã đặt.
 * Nhận `datChoId` hoặc `maDatCho`, gọi trực tiếp GET /api/v1/dat-cho/{id} hoặc /api/v1/dat-cho/ma/{maDatCho}.
 */
export default function BookingDetailModal({ datChoId = null, maDatCho = null, onClose }) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const canDownloadPdf = user?.vaiTro === 'ADMIN' || user?.vaiTro === 'NHAN_VIEN';

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloadingVeId, setDownloadingVeId] = useState(null);
  const [pdfError, setPdfError] = useState('');

  const fetchDetail = useCallback(async () => {
    if (!datChoId && !maDatCho) return;
    setLoading(true);
    setError(null);
    setPdfError('');
    try {
      const data = datChoId
        ? await paymentService.getBookingDetail(datChoId)
        : await paymentService.getBookingDetailByCode(maDatCho);
      setDetail(data);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [datChoId, maDatCho]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleDownloadPdf = async (veId) => {
    setDownloadingVeId(veId);
    setPdfError('');
    try {
      await paymentService.downloadTicketPdf(veId);
    } catch (err) {
      setPdfError(err?.message || 'Không thể tải vé PDF lúc này.');
    } finally {
      setDownloadingVeId(null);
    }
  };

  if (!datChoId && !maDatCho) return null;

  const statusMeta = getBookingStatusMeta(detail?.trangThai);
  const tickets = Array.isArray(detail?.ve) ? detail.ve : [];
  const payments = Array.isArray(detail?.thanhToan) ? detail.thanhToan : [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-detail-title"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="booking-detail-title" className="text-lg font-bold text-[#0f172a]">
                Chi tiết vé đã đặt
              </h2>
              {(detail?.maDatCho || maDatCho) && (
                <span className="rounded-md bg-[#e0f2fe] px-2.5 py-0.5 font-mono text-xs font-bold text-[#0369a1]">
                  {detail?.maDatCho || maDatCho}
                </span>
              )}
              {detail?.trangThai && (
                <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusMeta.badgeClass}`}>
                  {statusMeta.label}
                </span>
              )}
            </div>
            {detail && (
              <p className="mt-1 text-xs text-[#64748b]">
                Loại hành trình: <strong className="text-[#334155]">{formatTripType(detail.loaiChuyenBay)}</strong>
                {' · '}
                Ngày đặt: <strong className="text-[#334155]">{formatLocalDateTime(detail.ngayDat)}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết vé"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1] bg-white text-[#475569] transition hover:bg-[#f1f5f9] hover:text-[#0f172a]"
          >
            ✕
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {loading ? (
            <Loading message="Đang tải chi tiết đặt chỗ và vé..." />
          ) : error ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center">
              {error instanceof ApiError && (error.status === 401 || error.code === 'UNAUTHORIZED') ? (
                <>
                  <p className="text-sm font-semibold text-[#0f172a]">
                    Vui lòng đăng nhập để xem chi tiết vé đã đặt
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      navigate('/dang-nhap');
                    }}
                    className="mt-3 cursor-pointer rounded-lg bg-[#0284c7] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0369a1]"
                  >
                    Đăng nhập ngay
                  </button>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-rose-700">
                    Không thể tải chi tiết đặt chỗ
                  </p>
                  <p className="mt-1 text-xs text-rose-600">{error.message}</p>
                  <button
                    type="button"
                    onClick={fetchDetail}
                    className="mt-3 cursor-pointer rounded-lg bg-[#0284c7] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#0369a1]"
                  >
                    Thử lại
                  </button>
                </>
              )}
            </div>
          ) : detail ? (
            <>
              {/* Cảnh báo giữ chỗ */}
              {detail.trangThai === 'CHO_THANH_TOAN' && detail.hetHanGiuCho && (
                <div className="rounded-xl border border-[#fde68a] bg-[#fffbeb] px-4 py-3 text-xs text-[#92400e]">
                  Đơn đặt chỗ đang chờ thanh toán. Hạn giữ chỗ đến{' '}
                  <strong>{formatInstantVietnam(detail.hetHanGiuCho)}</strong> (giờ Việt Nam).
                </div>
              )}

              {/* Thông tin người đặt & tổng tiền */}
              <div className="grid gap-4 rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748b]">Người đặt</p>
                  <p className="mt-1 text-sm font-semibold text-[#0f172a]">{detail.hoTenNguoiDat || '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748b]">Liên hệ</p>
                  <p className="mt-1 text-xs font-medium text-[#334155] break-all">{detail.emailNguoiDat || '—'}</p>
                  <p className="text-xs text-[#475569]">{detail.soDienThoaiNguoiDat || '—'}</p>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748b]">Số hành khách</p>
                  <p className="mt-1 text-xs font-medium text-[#334155]">
                    {detail.soNguoiLon ?? 0} người lớn
                    {detail.soTreEm > 0 ? `, ${detail.soTreEm} trẻ em` : ''}
                    {detail.soEmBe > 0 ? `, ${detail.soEmBe} em bé` : ''}
                  </p>
                </div>
                <div className="sm:text-right">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-[#64748b]">Tổng tiền đơn</p>
                  <p className="mt-1 text-lg font-bold text-[#f97316]">
                    {formatCurrency(detail.tongGiaBan)}
                  </p>
                </div>
              </div>

              {pdfError && (
                <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                  {pdfError}
                </p>
              )}

              {/* Danh sách vé */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#0f172a]">
                  Danh sách vé ({tickets.length})
                </h3>
                {tickets.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-[#cbd5e1] p-6 text-center text-xs text-[#64748b]">
                    Chưa có vé nào được phát hành trong đơn đặt chỗ này.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {tickets.map((ve) => {
                      const ticketStatus = getTicketStatusMeta(ve.trangThai);
                      const flightStatus = getFlightStatusMeta(ve.trangThaiChuyenBay);
                      const dep = ve.thoiGianKhoiHanh;
                      const arr = ve.thoiGianHaCanh;
                      const hk = ve.hanhKhach;
                      return (
                        <article
                          key={ve.veId ?? ve.maVe}
                          className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-white shadow-[0px_1px_4px_rgba(15,23,42,0.04)]"
                        >
                          {/* Ticket header */}
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f1f5f9] bg-[#f8fafc] px-4 py-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded bg-[#e0f2fe] px-2 py-0.5 text-[11px] font-semibold text-[#0369a1]">
                                {formatFlightDirection(ve.chieuBay)}
                              </span>
                              <span className="text-xs text-[#64748b]">Mã vé:</span>
                              <span className="font-mono text-xs font-bold text-[#0f172a]">
                                {ve.maVe || '—'}
                              </span>
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${ticketStatus.badgeClass}`}>
                                {ticketStatus.label}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${flightStatus.badgeClass}`}>
                                {flightStatus.label}
                              </span>
                              {canDownloadPdf && ve.veId && (
                                <button
                                  type="button"
                                  disabled={downloadingVeId === ve.veId}
                                  onClick={() => handleDownloadPdf(ve.veId)}
                                  className="cursor-pointer rounded-md border border-[#0284c7] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0284c7] transition hover:bg-[#f0f9ff] disabled:opacity-50"
                                >
                                  {downloadingVeId === ve.veId ? 'Đang tải...' : 'Tải PDF'}
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="space-y-4 p-4">
                            {/* Airline & Route */}
                            <div className="grid items-center gap-4 sm:grid-cols-[1fr_auto_1fr]">
                              <div>
                                <p className="text-xs font-semibold text-[#64748b]">
                                  {ve.tenHangHangKhong || 'Hãng hàng không'}
                                  {ve.maChuyenBay ? ` · ${ve.maChuyenBay}` : ''}
                                </p>
                                <p className="mt-1 text-2xl font-bold text-[#0f172a]">
                                  {formatTime(dep?.dateTime, dep?.timeZone)}
                                </p>
                                <p className="text-xs font-semibold text-[#0284c7]">
                                  {ve.sanBayDi?.maSanBay || '—'} — {ve.sanBayDi?.thanhPho || '—'}
                                </p>
                                <p className="text-[11px] text-[#64748b]">
                                  {ve.sanBayDi?.tenSanBay || ''}
                                  {dep?.dateTime ? ` · ${formatDate(dep.dateTime, dep.timeZone)}` : ''}
                                </p>
                              </div>

                              <div className="text-center">
                                <p className="text-[11px] font-medium text-[#64748b]">
                                  {ve.thoiLuongPhut != null ? formatDuration(ve.thoiLuongPhut) : '—'}
                                </p>
                                <div className="my-1 flex items-center justify-center gap-1 text-[#94a3b8]">
                                  <span className="h-px w-10 bg-[#cbd5e1]" />
                                  <span className="text-sm">✈</span>
                                  <span className="h-px w-10 bg-[#cbd5e1]" />
                                </div>
                                <p className="text-[11px] text-[#64748b]">
                                  {formatCabinClass(ve.loaiKhoang)}
                                  {ve.soGhe ? ` · Ghế ${ve.soGhe}` : ''}
                                </p>
                              </div>

                              <div className="sm:text-right">
                                <p className="text-xs text-[#64748b]">Hạ cánh dự kiến</p>
                                <p className="mt-1 text-2xl font-bold text-[#0f172a]">
                                  {formatTime(arr?.dateTime, arr?.timeZone)}
                                </p>
                                <p className="text-xs font-semibold text-[#0284c7]">
                                  {ve.sanBayDen?.maSanBay || '—'} — {ve.sanBayDen?.thanhPho || '—'}
                                </p>
                                <p className="text-[11px] text-[#64748b]">
                                  {ve.sanBayDen?.tenSanBay || ''}
                                  {arr?.dateTime ? ` · ${formatDate(arr.dateTime, arr.timeZone)}` : ''}
                                </p>
                              </div>
                            </div>

                            {/* Passenger + Baggage + Price */}
                            <div className="grid gap-4 border-t border-[#f1f5f9] pt-3 text-xs sm:grid-cols-3">
                              <div className="space-y-1">
                                <p className="font-semibold text-[#334155]">Hành khách</p>
                                <p className="font-bold text-[#0f172a]">{hk?.hoTen || '—'}</p>
                                <p className="text-[#64748b]">
                                  {formatPassengerType(hk?.loaiHanhKhach)} · {formatGender(hk?.gioiTinh)}
                                </p>
                                <p className="text-[#64748b]">
                                  Ngày sinh: {formatLocalDate(hk?.ngaySinh)}
                                </p>
                                {hk?.cmndPassport && (
                                  <p className="text-[#64748b]">CCCD/Passport: {hk.cmndPassport}</p>
                                )}
                                {hk?.soDienThoai && (
                                  <p className="text-[#64748b]">SĐT: {hk.soDienThoai}</p>
                                )}
                                {hk?.email && (
                                  <p className="break-all text-[#64748b]">Email: {hk.email}</p>
                                )}
                              </div>

                              <div className="space-y-1">
                                <p className="font-semibold text-[#334155]">Hành lý &amp; Dịch vụ</p>
                                <p className="text-[#475569]">
                                  Xách tay: <strong>{ve.hanhLyXachTayKg ?? 0} kg</strong>
                                </p>
                                <p className="text-[#475569]">
                                  Ký gửi: <strong>{ve.hanhLyKyGuiKg ?? 0} kg</strong>
                                </p>
                                {ve.goiHanhLyId && (
                                  <p className="text-[#475569]">
                                    Gói hành lý mua thêm: #{ve.goiHanhLyId}
                                  </p>
                                )}
                                <p className="text-[#475569]">
                                  Ghế ngồi: <strong>{ve.soGhe || 'Chưa gán'}</strong>
                                </p>
                                <p className="text-[#475569]">
                                  Cước hành lý: <strong>{formatCurrency(ve.cuocHanhLy)}</strong>
                                </p>
                              </div>

                              <div className="space-y-1 sm:text-right">
                                <p className="font-semibold text-[#334155]">Chi tiết giá vé</p>
                                <p className="text-[#64748b]">
                                  Giá vé: <span className="text-[#334155]">{formatCurrency(ve.giaBan)}</span>
                                </p>
                                <p className="text-[#64748b]">
                                  Thuế &amp; phí: <span className="text-[#334155]">{formatCurrency(ve.thuePhi)}</span>
                                </p>
                                {Number(ve.cuocHanhLy) > 0 && (
                                  <p className="text-[#64748b]">
                                    Hành lý: <span className="text-[#334155]">{formatCurrency(ve.cuocHanhLy)}</span>
                                  </p>
                                )}
                                <p className="pt-1 text-sm font-bold text-[#0f172a]">
                                  Tổng vé: <span className="text-[#f97316]">{formatCurrency(ve.tongGia)}</span>
                                </p>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* Lịch sử thanh toán của đơn */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-[#0f172a]">
                  Thông tin thanh toán ({payments.length})
                </h3>
                {payments.length === 0 ? (
                  <div className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] px-4 py-3 text-xs text-[#64748b]">
                    Chưa có giao dịch thanh toán nào cho đơn đặt chỗ này.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-xl border border-[#e2e8f0]">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#e2e8f0] bg-[#f8fafc] text-[#64748b]">
                          <th className="px-3 py-2.5 font-semibold">Mã giao dịch</th>
                          <th className="px-3 py-2.5 font-semibold">Phương thức</th>
                          <th className="px-3 py-2.5 font-semibold">Số tiền</th>
                          <th className="px-3 py-2.5 font-semibold">Thời gian</th>
                          <th className="px-3 py-2.5 font-semibold">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f1f5f9] text-[#334155]">
                        {payments.map((p, idx) => {
                          const pStatus = getPaymentStatusMeta(p.trangThai);
                          return (
                            <tr key={p.maGiaoDich || idx}>
                              <td className="px-3 py-2.5 font-mono font-semibold text-[#0f172a]">
                                {p.maGiaoDich || '—'}
                                {p.maGiaoDichDoiTac && (
                                  <span className="block font-sans text-[10px] font-normal text-[#64748b]">
                                    Mã đối tác: {p.maGiaoDichDoiTac}
                                  </span>
                                )}
                              </td>
                              <td className="px-3 py-2.5">{formatPaymentMethod(p.phuongThuc)}</td>
                              <td className="px-3 py-2.5 font-semibold text-[#0f172a]">
                                {formatCurrency(p.soTien)}
                              </td>
                              <td className="px-3 py-2.5">{formatLocalDateTime(p.thoiGianThanhToan)}</td>
                              <td className="px-3 py-2.5">
                                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${pStatus.badgeClass}`}>
                                  {pStatus.label}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#e2e8f0] bg-[#f8fafc] px-5 py-3 sm:px-6 print:hidden">
          {detail?.trangThai === 'CHO_THANH_TOAN' && (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                navigate('/tai-khoan/thanh-toan', {
                  state: { preselectDatChoId: detail.datChoId },
                });
              }}
              className="cursor-pointer rounded-lg bg-[#0284c7] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0369a1]"
            >
              Thanh toán ngay
            </button>
          )}
          {detail && (
            <button
              type="button"
              onClick={() => window.print()}
              className="cursor-pointer rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] transition hover:bg-[#f1f5f9]"
            >
              In chi tiết
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] transition hover:bg-[#f1f5f9]"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
