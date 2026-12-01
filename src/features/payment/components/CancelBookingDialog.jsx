import { useEffect, useRef, useState } from 'react';
import { formatCurrency } from '../../../utils/formatters';

/**
 * Hộp thoại xác nhận trước khi hủy đơn đặt chỗ đang chờ thanh toán.
 * Thao tác hủy là không thể hoàn tác nên bắt buộc người dùng xác nhận,
 * theo đúng mẫu alertdialog dùng chung của dự án.
 */
export default function CancelBookingDialog({ bookings, onCancel, onConfirm }) {
  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const closeButtonRef = useRef(null);

  useEffect(() => {
    function onEscape(event) {
      if (event.key === 'Escape' && !processing) onCancel();
    }
    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [onCancel, processing]);

  useEffect(() => {
    closeButtonRef.current?.focus();
  }, []);

  const list = Array.isArray(bookings) ? bookings : [];
  const nhieuDon = list.length > 1;

  async function confirm() {
    if (processing) return;
    setProcessing(true);
    setErrorMessage('');
    try {
      await onConfirm(list);
    } catch (error) {
      setErrorMessage(error?.message || 'Không thể hủy đơn đặt chỗ. Vui lòng thử lại.');
      setProcessing(false);
    }
  }

  return <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0f172a]/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !processing) onCancel(); }}>
    <section role="alertdialog" aria-modal="true" aria-labelledby="cancel-booking-title" aria-describedby="cancel-booking-description" className="w-full max-w-[520px] overflow-hidden rounded-2xl bg-white shadow-[0_24px_64px_rgba(15,23,42,0.19)]">
      <header className="flex items-center justify-between border-b border-[#e2e8f0] p-6">
        <h2 id="cancel-booking-title" className="text-xl font-semibold text-[#0f172a]">Xác nhận hủy đặt chỗ</h2>
        <button type="button" onClick={onCancel} disabled={processing} aria-label="Đóng hộp thoại" className="rounded p-1 text-[#64748b] hover:bg-[#f1f5f9] disabled:opacity-50">✕</button>
      </header>
      <div className="space-y-5 p-6">
        <span className="flex size-12 items-center justify-center rounded-full bg-[#fef2f2] text-2xl text-[#dc2626]" aria-hidden="true">!</span>
        <p id="cancel-booking-description" className="text-base font-semibold text-[#0f172a]">
          {nhieuDon
            ? `Bạn có chắc chắn muốn hủy ${list.length} đơn đặt chỗ đang chờ thanh toán?`
            : `Bạn có chắc chắn muốn hủy đơn đặt chỗ ${list[0]?.maDatCho || ''}?`}
        </p>
        <ul className="divide-y divide-[#e2e8f0] rounded-lg border border-[#e2e8f0]">
          {list.map((item) => <li key={item.datChoId} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
            <span><span className="font-semibold text-[#0284c7]">{item.maDatCho}</span>{item.tuyenBay ? <span className="text-[#64748b]"> • {item.tuyenBay}</span> : null}</span>
            <span className="font-semibold text-[#0f172a]">{item.giaTien == null ? '—' : formatCurrency(item.giaTien)}</span>
          </li>)}
        </ul>
        <div className="flex items-start gap-3 rounded-lg bg-[#fffbeb] p-4 text-[13px] text-[#92400e]">
          <span aria-hidden="true">⚠</span>
          <span>Thao tác này không thể hoàn tác. Chỗ đã giữ sẽ được trả lại và đơn chuyển sang trạng thái đã hủy.</span>
        </div>
        {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
      </div>
      <footer className="flex justify-end gap-3 bg-[#f8fafc] px-6 py-4">
        <button type="button" ref={closeButtonRef} onClick={onCancel} disabled={processing} className="h-10 rounded-lg border border-[#cbd5e1] bg-white px-4 text-sm font-semibold text-[#334155] hover:bg-[#f1f5f9] disabled:opacity-50">Giữ lại đơn</button>
        <button type="button" onClick={confirm} disabled={processing} className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#ef4444] px-4 text-sm font-semibold text-white hover:bg-[#dc2626] disabled:opacity-50">{processing ? 'Đang hủy...' : 'Xác nhận hủy'}</button>
      </footer>
    </section>
  </div>;
}
