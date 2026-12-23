import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatDuration, formatTime } from '../../../utils/formatters';
import { myFlightsService } from '../myFlightsService';
import { validateLookup } from '../lookupValidation';

const initial = { mode: 'maDatCho', maDatCho: '', maVe: '', email: '', soDienThoai: '' };
const statuses = { DUNG_GIO: 'Đúng giờ', DELAY: 'Hoãn chuyến', DA_HUY: 'Đã hủy' };
const cabinLabels = { PHO_THONG: 'Phổ thông', THUONG_GIA: 'Thương gia' };

function FlightCard({ flight }) {
  const [expanded, setExpanded] = useState(false);
  const departure = flight.thoiGianKhoiHanh;
  const arrival = flight.thoiGianHaCanh;
  const status = flight.trangThaiChuyenBay;
  const hasBaggage = flight.hanhLyXachTayKg != null || flight.hanhLyKyGuiKg != null;

  return (
    <article className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#64748b]">
            {flight.tenHangHangKhong || 'Hãng hàng không'}
          </p>
          <h3 className="mt-1 text-lg font-bold text-[#0f172a]">
            {flight.maChuyenBay || '—'}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {flight.loaiKhoang && (
            <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-xs font-semibold text-[#0369a1]">
              {cabinLabels[flight.loaiKhoang] || flight.loaiKhoang}
            </span>
          )}
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              status === 'DUNG_GIO'
                ? 'bg-emerald-50 text-emerald-700'
                : status === 'DA_HUY'
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-amber-50 text-amber-700'
            }`}
          >
            {statuses[status] || status || 'Chưa cập nhật'}
          </span>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
        <div>
          <p className="text-2xl font-bold text-[#0f172a]">
            {formatTime(departure?.dateTime, departure?.timeZone)}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0284c7]">
            {flight.sanBayDi?.maSanBay || '—'}
          </p>
          <p className="text-xs text-[#64748b]">
            {flight.sanBayDi?.thanhPho || flight.sanBayDi?.tenSanBay || '—'}
          </p>
        </div>
        <div className="min-w-16 text-center text-[#94a3b8]">
          {flight.thoiLuongPhut != null && (
            <p className="mb-1 text-[11px] font-medium text-[#64748b]">
              {formatDuration(flight.thoiLuongPhut)}
            </p>
          )}
          <div className="flex items-center justify-center gap-1">
            <span className="hidden h-px w-6 bg-[#cbd5e1] sm:inline-block" />
            <span>✈</span>
            <span className="hidden h-px w-6 bg-[#cbd5e1] sm:inline-block" />
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-[#0f172a]">
            {formatTime(arrival?.dateTime, arrival?.timeZone)}
          </p>
          <p className="mt-1 text-sm font-semibold text-[#0284c7]">
            {flight.sanBayDen?.maSanBay || '—'}
          </p>
          <p className="text-xs text-[#64748b]">
            {flight.sanBayDen?.thanhPho || flight.sanBayDen?.tenSanBay || '—'}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4 text-xs text-[#64748b]">
        <span>Khởi hành: {formatDate(departure?.dateTime, departure?.timeZone)} ({departure?.timeZone || '—'})</span>
        <span>Hạ cánh: {formatDate(arrival?.dateTime, arrival?.timeZone)} ({arrival?.timeZone || '—'})</span>
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="cursor-pointer font-semibold text-[#0284c7] hover:underline"
        >
          {expanded ? 'Thu gọn chi tiết' : 'Xem chi tiết'}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 grid gap-3 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] p-4 text-xs text-[#334155] sm:grid-cols-2">
          <div>
            <p className="font-semibold text-[#0f172a]">Sân bay khởi hành</p>
            <p className="mt-1">{flight.sanBayDi?.tenSanBay || '—'} ({flight.sanBayDi?.maSanBay || '—'})</p>
            <p className="text-[#64748b]">{flight.sanBayDi?.thanhPho || '—'}{flight.sanBayDi?.quocGia ? `, ${flight.sanBayDi.quocGia}` : ''}</p>
          </div>
          <div>
            <p className="font-semibold text-[#0f172a]">Sân bay hạ cánh</p>
            <p className="mt-1">{flight.sanBayDen?.tenSanBay || '—'} ({flight.sanBayDen?.maSanBay || '—'})</p>
            <p className="text-[#64748b]">{flight.sanBayDen?.thanhPho || '—'}{flight.sanBayDen?.quocGia ? `, ${flight.sanBayDen.quocGia}` : ''}</p>
          </div>
          <div>
            <p className="font-semibold text-[#0f172a]">Hạng khoang &amp; Thời lượng</p>
            <p className="mt-1">
              Hạng khoang: <strong>{flight.loaiKhoang ? (cabinLabels[flight.loaiKhoang] || flight.loaiKhoang) : 'Chưa cập nhật'}</strong>
            </p>
            <p className="text-[#64748b]">
              Thời gian bay dự kiến: {flight.thoiLuongPhut != null ? formatDuration(flight.thoiLuongPhut) : 'Chưa cập nhật'}
            </p>
          </div>
          <div>
            <p className="font-semibold text-[#0f172a]">Hành lý tiêu chuẩn</p>
            {hasBaggage ? (
              <>
                <p className="mt-1">Xách tay: <strong>{flight.hanhLyXachTayKg ?? 0} kg</strong></p>
                <p className="text-[#64748b]">Ký gửi: <strong>{flight.hanhLyKyGuiKg ?? 0} kg</strong></p>
              </>
            ) : (
              <p className="mt-1 text-[#64748b]">Liên hệ hãng hoặc đăng nhập để xem chi tiết gói hành lý.</p>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

export default function MyFlightsPage() {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [requestError, setRequestError] = useState('');
  const [flights, setFlights] = useState(null);
  const [loading, setLoading] = useState(false);

  function update(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => ({ ...previous, [field]: undefined }));
  }

  function switchMode(mode) {
    setForm((previous) => ({ ...previous, mode }));
    setErrors((previous) => ({ ...previous, maDatCho: undefined, maVe: undefined }));
    setRequestError('');
  }

  async function submit(event) {
    event.preventDefault();
    if (loading) return;
    const validation = validateLookup(form);
    setErrors(validation);
    if (Object.keys(validation).length) return;
    setLoading(true);
    setRequestError('');
    setFlights(null);
    try {
      const result = await myFlightsService.lookup(form);
      setFlights(result);
    } catch (error) {
      for (const detail of error.details || []) {
        if (['maDatCho', 'maVe', 'email', 'soDienThoai'].includes(detail.field)) {
          setErrors((previous) => ({ ...previous, [detail.field]: detail.message }));
        }
      }
      setRequestError(
        error.code === 'BOOKING_LOOKUP_FAILED'
          ? 'Không tìm thấy chuyến bay với thông tin đã cung cấp. Hãy kiểm tra lại mã và thông tin liên hệ.'
          : error.code === 'LOOKUP_RATE_LIMITED'
            ? 'Bạn đã tra cứu quá nhiều lần. Vui lòng thử lại sau.'
            : error.status === 403
              ? 'Không thể xác minh yêu cầu tra cứu (CSRF). Vui lòng tải lại trang và thử lại.'
              : error.message || 'Không thể tra cứu chuyến bay.'
      );
    } finally {
      setLoading(false);
    }
  }

  const codeField = form.mode === 'maVe' ? 'maVe' : 'maDatCho';
  const codeLabel = form.mode === 'maVe' ? 'Mã vé' : 'Mã đặt chỗ';
  const codePlaceholder = form.mode === 'maVe' ? 'Ví dụ: VE1234ABCD' : 'Ví dụ: MH002 (hoặc mã vé)';

  return (
    <div className="w-full bg-[#f8fafc]">
      <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-12">
        <nav className="mb-6 text-xs text-[#64748b]">
          <Link to="/" className="hover:text-[#0284c7]">Trang chủ</Link> / Xem chuyến bay của tôi
        </nav>

        <div className="mb-7">
          <span className="rounded-full bg-[#e0f2fe] px-3 py-1 text-xs font-semibold text-[#0369a1]">
            TRA CỨU NHANH
          </span>
          <h1 className="mt-4 text-3xl font-bold text-[#0f172a] sm:text-4xl">
            Xem chuyến bay của tôi
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64748b]">
            Nhập mã đặt chỗ hoặc mã vé cùng email và số điện thoại đã dùng khi đặt vé. Không cần đăng nhập.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:items-start">
          <form
            onSubmit={submit}
            noValidate
            className="rounded-xl border border-[#e2e8f0] bg-white p-5 shadow-sm sm:p-6"
          >
            <h2 className="text-lg font-bold text-[#0f172a]">Thông tin xác minh</h2>
            <p className="mt-1 text-xs leading-5 text-[#64748b]">
              Chọn tra cứu bằng mã đặt chỗ hoặc mã vé, sau đó xác minh email và số điện thoại.
            </p>

            {/* Chọn loại mã tra cứu */}
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-lg bg-[#f1f5f9] p-1" role="tablist" aria-label="Loại mã tra cứu">
              <button
                type="button"
                role="tab"
                aria-selected={form.mode === 'maDatCho'}
                onClick={() => switchMode('maDatCho')}
                className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
                  form.mode === 'maDatCho'
                    ? 'bg-white text-[#0284c7] shadow-xs'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Mã đặt chỗ
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={form.mode === 'maVe'}
                onClick={() => switchMode('maVe')}
                className={`cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
                  form.mode === 'maVe'
                    ? 'bg-white text-[#0284c7] shadow-xs'
                    : 'text-[#64748b] hover:text-[#0f172a]'
                }`}
              >
                Mã vé
              </button>
            </div>

            <div className="mt-5 space-y-4">
              {[
                [codeField, codeLabel, codePlaceholder, 'text', 20],
                ['email', 'Email', 'email@example.com', 'email', 100],
                ['soDienThoai', 'Số điện thoại', 'Số điện thoại khi đặt vé', 'tel', 20],
              ].map(([field, label, placeholder, type, maxLength]) => (
                <div key={field}>
                  <label htmlFor={`lookup-${field}`} className="block text-xs font-semibold text-[#334155]">
                    {label} *
                  </label>
                  <input
                    id={`lookup-${field}`}
                    type={type}
                    value={form[field]}
                    onChange={(event) => update(field, event.target.value)}
                    maxLength={maxLength}
                    autoComplete={field === 'email' ? 'email' : field === 'soDienThoai' ? 'tel' : 'off'}
                    disabled={loading}
                    aria-invalid={!!errors[field]}
                    aria-describedby={errors[field] ? `lookup-${field}-error` : undefined}
                    placeholder={placeholder}
                    className={`mt-2 h-11 w-full rounded-lg border px-3 text-sm outline-none focus:border-[#0284c7] disabled:bg-slate-50 ${
                      errors[field] ? 'border-rose-400' : 'border-[#cbd5e1]'
                    }`}
                  />
                  {errors[field] && (
                    <p id={`lookup-${field}-error`} role="alert" className="mt-1 text-xs text-rose-600">
                      {errors[field]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 h-11 w-full cursor-pointer rounded-lg bg-[#0284c7] text-sm font-semibold text-white hover:bg-[#0369a1] disabled:opacity-50"
            >
              {loading ? 'Đang tra cứu...' : 'Xem thông tin chuyến bay'}
            </button>

            {requestError && (
              <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                {requestError}
              </p>
            )}

            <p className="mt-4 text-xs leading-5 text-[#64748b]">
              Để bảo vệ thông tin cá nhân, tra cứu không đăng nhập chỉ hiển thị thông tin chuyến bay sau khi xác minh đúng email và số điện thoại. Muốn xem đầy đủ hành khách và thanh toán, vui lòng{' '}
              <Link to="/dang-nhap" className="font-semibold text-[#0284c7] hover:underline">
                đăng nhập
              </Link>
              .
            </p>
          </form>

          <section aria-label="Kết quả tra cứu" className="space-y-4">
            {loading && (
              <div role="status" className="rounded-xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
                Đang xác minh và tải chuyến bay...
              </div>
            )}
            {flights === null && !loading && (
              <div className="rounded-xl border border-[#e2e8f0] bg-white px-6 py-16 text-center shadow-sm">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#e0f2fe] text-2xl text-[#0284c7]">
                  ✈
                </div>
                <h2 className="mt-4 font-semibold text-[#0f172a]">Chuyến bay của bạn sẽ hiển thị tại đây</h2>
                <p className="mt-2 text-sm text-[#64748b]">
                  Điền mã đặt chỗ hoặc mã vé cùng thông tin liên hệ bên trái để tra cứu.
                </p>
              </div>
            )}
            {flights && (
              <>
                <h2 className="text-lg font-bold text-[#0f172a]">Kết quả chuyến bay ({flights.length})</h2>
                {flights.length ? (
                  flights.map((flight) => <FlightCard key={flight.chuyenBayId} flight={flight} />)
                ) : (
                  <div className="rounded-xl border border-[#e2e8f0] bg-white p-8 text-center text-sm text-[#64748b]">
                    Đặt chỗ đã xác minh nhưng chưa có chuyến bay để hiển thị.
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
