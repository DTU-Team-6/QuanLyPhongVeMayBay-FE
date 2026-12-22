import { useEffect, useMemo } from 'react';
import { formatCurrency } from '../../../utils/formatters';
import { formatLocalDate } from '../utils/paymentFormatters';

/**
 * Hộp thoại xác nhận hủy đặt chỗ / hủy vé chờ thanh toán (6.4.3).
 * - Hiển thị danh sách mã đặt chỗ, tuyến bay, ngày bay và tổng số tiền VNĐ bị hủy.
 * - Nhấn rõ thao tác không thể hoàn tác.
 * - Hỗ trợ đóng bằng phím Escape và click backdrop (bị khóa khi đang gọi API).
 */
export default function CancelBookingDialog({
  bookings = [],
  submitting = false,
  error = null,
  onCancel,
  onConfirm,
}) {
  const isOpen = Array.isArray(bookings) && bookings.length > 0;

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        onCancel?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onCancel]);

  const totalAmount = useMemo(() => {
    if (!isOpen) return 0;
    return bookings.reduce((sum, item) => {
      const value = Number(item?.giaTien);
      return Number.isFinite(value) ? sum + value : sum;
    }, 0);
  }, [bookings, isOpen]);

  if (!isOpen) return null;

  const isMultiple = bookings.length > 1;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f172a]/50 p-4 backdrop-blur-[1px]"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onCancel?.();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-booking-title"
        aria-describedby="cancel-booking-description"
        className="flex max-h-[90vh] w-full max-w-[560px] flex-col overflow-hidden rounded-2xl border border-[#e2e8f0] bg-white shadow-[0_24px_64px_rgba(15,23,42,0.22)]"
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-4 border-b border-[#e2e8f0] bg-[#f8fafc] px-6 py-4">
          <h2 id="cancel-booking-title" className="text-[18px] font-bold text-[#0f172a]">
            {isMultiple
              ? `Xác nhận hủy ${bookings.length} mã đặt chỗ`
              : 'Xác nhận hủy vé'}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Đóng hộp thoại"
            className="flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#cbd5e1] bg-white text-[#475569] transition hover:bg-[#f1f5f9] hover:text-[#0f172a] disabled:cursor-not-allowed disabled:opacity-50"
          >
            ✕
          </button>
        </header>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
          <div className="flex items-start gap-3.5">
            <span
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-red-600"
              aria-hidden="true"
            >
              <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                />
              </svg>
            </span>
            <div className="min-w-0">
              <p
                id="cancel-booking-description"
                className="text-[15px] font-bold leading-snug text-[#0f172a]"
              >
                {isMultiple
                  ? `Bạn có chắc chắn muốn hủy ${bookings.length} đơn đặt chỗ đã chọn?`
                  : `Bạn có chắc chắn muốn hủy mã đặt chỗ ${bookings[0].maDatCho}?`}
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#64748b]">
                Vui lòng kiểm tra kỹ thông tin hành trình và số tiền trước khi xác nhận hủy.
              </p>
            </div>
          </div>

          {/* Danh sách đơn bị hủy */}
          <div className="overflow-hidden rounded-xl border border-[#e2e8f0] bg-[#f8fafc]">
            <ul className="max-h-[220px] divide-y divide-[#e2e8f0] overflow-y-auto">
              {bookings.map((item) => (
                <li
                  key={item.datChoId}
                  className="flex items-start justify-between gap-3 px-4 py-3 text-[13px]"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#e0f2fe] px-2 py-0.5 font-mono text-[12px] font-bold text-[#0369a1]">
                        {item.maDatCho || `#${item.datChoId}`}
                      </span>
                      <span className="font-semibold text-[#0f172a]">
                        {item.tuyenBay || '—'}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#64748b]">
                      Ngày bay:{' '}
                      <span className="font-medium text-[#334155]">
                        {formatLocalDate(item.ngayBay)}
                      </span>
                    </p>
                  </div>
                  <div className="shrink-0 text-right font-bold text-[#0f172a]">
                    {formatCurrency(item.giaTien)}
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex items-center justify-between gap-3 border-t border-[#cbd5e1] bg-white px-4 py-3">
              <span className="text-[13px] font-semibold text-[#334155]">
                {isMultiple
                  ? `Tổng tiền (${bookings.length} đơn)`
                  : 'Tổng tiền đơn hủy'}
              </span>
              <span className="text-[17px] font-bold text-red-600">
                {formatCurrency(totalAmount)}
              </span>
            </div>
          </div>

          {/* Cảnh báo không thể hoàn tác */}
          <div className="flex items-start gap-2.5 rounded-xl border border-[#fde68a] bg-[#fffbeb] p-3.5 text-[12px] leading-relaxed text-[#92400e]">
            <svg
              className="mt-0.5 size-4 shrink-0 text-[#d97706]"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
              />
            </svg>
            <span>
              <strong>Thao tác này không thể hoàn tác.</strong> Sau khi xác nhận, mã đặt chỗ và các vé
              chờ thanh toán liên quan sẽ chuyển sang trạng thái <strong>Đã hủy</strong> và không thể
              khôi phục.
            </span>
          </div>

          {/* Lỗi API inline */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-[13px] font-medium text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-[#f1f5f9] bg-[#f8fafc] px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            autoFocus
            className="h-10 cursor-pointer rounded-lg border border-[#cbd5e1] bg-white px-4 text-[13px] font-semibold text-[#334155] transition hover:bg-[#f1f5f9] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Giữ lại
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={submitting}
            className="inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-lg bg-red-600 px-4 text-[13px] font-semibold text-white transition hover:bg-red-700 active:bg-red-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <span
                className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                aria-hidden="true"
              />
            )}
            <span>{submitting ? 'Đang hủy vé...' : 'Xác nhận hủy vé'}</span>
          </button>
        </footer>
      </section>
    </div>
  );
}
