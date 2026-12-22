import { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PassengerForm from '../components/PassengerForm';
import TripSummaryCard from '../components/TripSummaryCard';
import PaymentSummaryCard from '../components/PaymentSummaryCard';
import bookingService from '../services/bookingService';
import paymentService from '../../payment/services/paymentService';
import { ApiError } from '../../../services/apiClient';
import { useAuth } from '../../../context/AuthContext';
import {
  buildFlightSearchPath,
  clearBookingDraft,
  loadBookingDraft,
  mapProfileToPassenger,
  saveBookingDraft,
} from '../utils/bookingHelpers';

/**
 * Stepper hiển thị bước đặt vé
 */
function BookingStepper({ currentStep, onStepClick }) {
  const steps = [
    { label: 'Chọn chuyến bay', step: 1 },
    { label: 'Thông tin hành khách', step: 2 },
    { label: 'Thanh toán', step: 3 },
  ];

  return (
    <div className="flex items-center gap-0">
      {steps.map((s, idx) => {
        const isBackStep = s.step === 1 && s.step < currentStep && typeof onStepClick === 'function';
        const content = (
          <div className="flex flex-col items-center">
            <div
              className={`size-8 rounded-full flex items-center justify-center text-[13px] font-bold border-2 transition
              ${
                s.step < currentStep
                  ? 'bg-[#0284c7] border-[#0284c7] text-white'
                  : s.step === currentStep
                    ? 'bg-white border-[#0284c7] text-[#0284c7]'
                    : 'bg-white border-[#cbd5e1] text-[#94a3b8]'
              }`}
            >
              {s.step < currentStep ? '✓' : s.step}
            </div>
            <span
              className={`text-[11px] mt-1 whitespace-nowrap ${
                s.step === currentStep
                  ? 'text-[#0284c7] font-semibold'
                  : isBackStep
                    ? 'text-[#0284c7] font-medium group-hover:underline'
                    : 'text-[#94a3b8]'
              }`}
            >
              {s.label}
            </span>
          </div>
        );

        return (
          <div key={s.step} className="flex items-center">
            {isBackStep ? (
              <button
                type="button"
                onClick={() => onStepClick(s.step)}
                className="group cursor-pointer rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                aria-label="Quay lại chọn chuyến bay"
              >
                {content}
              </button>
            ) : (
              content
            )}
            {idx < steps.length - 1 && (
              <div
                className={`flex-1 h-px mx-2 mt-[-12px] min-w-[40px] ${
                  s.step < currentStep ? 'bg-[#0284c7]' : 'bg-[#e2e8f0]'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Trang khai báo thông tin hành khách – 6.4.8
 * Nhận state từ location.state: { chuyenDi, chuyenVe, soNguoiLon, soTreEm, soEmBe, loaiVe, tongTien, searchQuery, selectedAirlines, sortKey, currentLeg }
 */
export default function PassengerInfoPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading, refreshPersonalInfo } = useAuth();

  // Khôi phục context chuyến bay từ sessionStorage nếu người dùng reload trực tiếp URL
  const [draft] = useState(() => (state?.chuyenDi ? null : loadBookingDraft()));
  const bookingContext = state?.chuyenDi ? state : draft;

  const chuyenDi = bookingContext?.chuyenDi || null;
  const chuyenVe = bookingContext?.chuyenVe || null;
  const soNguoiLon = bookingContext?.soNguoiLon || 1;
  const soTreEm = bookingContext?.soTreEm || 0;
  const soEmBe = bookingContext?.soEmBe || 0;
  const loaiVe = bookingContext?.loaiVe || 'oneWay';
  const tongTien = bookingContext?.tongTien ?? null;
  const searchQuery = bookingContext?.searchQuery || '';
  const selectedAirlines = Array.isArray(bookingContext?.selectedAirlines)
    ? bookingContext.selectedAirlines
    : [];
  const sortKey = typeof bookingContext?.sortKey === 'string' ? bookingContext.sortKey : 'deXuat';
  const currentLeg = bookingContext?.currentLeg === 've' ? 've' : 'di';

  const [danhSachHanhKhach, setDanhSachHanhKhach] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [baggageOptionsDi, setBaggageOptionsDi] = useState([]);
  const [baggageOptionsVe, setBaggageOptionsVe] = useState([]);

  // Trạng thái điền nhanh từ hồ sơ cá nhân
  const [quickFilling, setQuickFilling] = useState(false);
  const [quickFillNotice, setQuickFillNotice] = useState(null);
  const [quickFillRequest, setQuickFillRequest] = useState(null);
  const quickFillTokenRef = useRef(0);

  useEffect(() => {
    if (state?.chuyenDi) {
      saveBookingDraft({
        chuyenDi: state.chuyenDi,
        chuyenVe: state.chuyenVe || null,
        soNguoiLon: state.soNguoiLon || 1,
        soTreEm: state.soTreEm || 0,
        soEmBe: state.soEmBe || 0,
        loaiVe: state.loaiVe || 'oneWay',
        tongTien: state.tongTien ?? null,
        searchQuery: state.searchQuery || '',
        selectedAirlines: state.selectedAirlines || [],
        sortKey: state.sortKey || 'deXuat',
        currentLeg: state.currentLeg || 'di',
      });
    }
  }, [state]);

  useEffect(() => {
    if (!chuyenDi) {
      navigate('/chuyen-bay', { replace: true });
    }
  }, [chuyenDi, navigate]);

  useEffect(() => {
    bookingService.getBaggageOptions().then((opts) => {
      setBaggageOptionsDi(opts);
      setBaggageOptionsVe(opts);
    });
  }, []);

  if (!chuyenDi) return null;

  const handleBackToFlights = () => {
    const targetPath = buildFlightSearchPath({
      searchQuery,
      chuyenDi,
      chuyenVe,
      soNguoiLon,
      soTreEm,
      soEmBe,
      loaiVe,
    });
    navigate(targetPath, {
      state: {
        restoreSelection: { di: chuyenDi, ve: chuyenVe },
        selectedAirlines,
        sortKey,
        currentLeg,
      },
    });
  };

  const handleQuickFillFromProfile = async () => {
    if (!isAuthenticated || !user || quickFilling) return;

    setQuickFilling(true);
    setQuickFillNotice(null);
    let profile = user;
    let usedFallback = false;

    try {
      const freshProfile = await refreshPersonalInfo();
      if (freshProfile) profile = freshProfile;
    } catch (err) {
      if (err?.status === 401 || err?.code === 'UNAUTHORIZED') {
        setQuickFillNotice({
          type: 'error',
          message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để sử dụng điền nhanh.',
        });
        setQuickFilling(false);
        return;
      }
      // Giữ trải nghiệm mượt nếu API hồ sơ tạm lỗi nhưng context đã có dữ liệu
      usedFallback = true;
    }

    const { values, filledFields, missingFields, nameNormalized } = mapProfileToPassenger(profile);

    if (filledFields.length === 0) {
      setQuickFillNotice({
        type: 'warning',
        message: 'Hồ sơ của bạn chưa có thông tin để điền nhanh.',
        showProfileLink: true,
      });
      setQuickFilling(false);
      return;
    }

    quickFillTokenRef.current += 1;
    setQuickFillRequest({ token: quickFillTokenRef.current, values });

    // Xóa thông báo lỗi cũ của các trường vừa được điền cho hành khách đầu tiên
    setErrors((prev) => {
      if (!prev[0]) return prev;
      const nextFirst = { ...prev[0] };
      filledFields.forEach((f) => {
        delete nextFirst[f.key];
      });
      const next = { ...prev };
      if (Object.keys(nextFirst).length === 0) {
        delete next[0];
      } else {
        next[0] = nextFirst;
      }
      return next;
    });

    if (missingFields.length > 0) {
      setQuickFillNotice({
        type: 'warning',
        message: `Đã điền ${filledFields.length}/${filledFields.length + missingFields.length} trường từ hồ sơ cho hành khách 1 (người liên hệ). Còn thiếu: ${missingFields.map((f) => f.label).join(', ')}.`,
        nameNormalized,
        usedFallback,
        showProfileLink: true,
      });
    } else {
      setQuickFillNotice({
        type: 'success',
        message: 'Đã điền nhanh thông tin từ hồ sơ cho hành khách 1 (người liên hệ). Bạn có thể chỉnh sửa lại nếu cần.',
        nameNormalized,
        usedFallback,
        showProfileLink: false,
      });
    }

    setQuickFilling(false);
  };

  const validate = (danhSach) => {
    const newErrors = {};
    let isValid = true;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const resolveFlightDate = (raw) => {
      if (!raw) return today;
      if (typeof raw === 'string') {
        const parsed = new Date(`${raw.slice(0, 10)}T00:00:00`);
        return Number.isNaN(parsed.getTime()) ? today : parsed;
      }
      if (Array.isArray(raw) && raw.length >= 3) {
        return new Date(raw[0], raw[1] - 1, raw[2]);
      }
      if (typeof raw === 'object') {
        const iso = raw.thoiGianDiaPhuong || raw.gioDiaPhuong || raw.iso || raw.value;
        if (typeof iso === 'string') {
          const parsed = new Date(`${iso.slice(0, 10)}T00:00:00`);
          return Number.isNaN(parsed.getTime()) ? today : parsed;
        }
      }
      return today;
    };
    const flightDate = resolveFlightDate(chuyenDi?.thoiGianKhoiHanh);

    const calcAge = (birthStr, refDate) => {
      const b = new Date(`${birthStr}T00:00:00`);
      let age = refDate.getFullYear() - b.getFullYear();
      const m = refDate.getMonth() - b.getMonth();
      if (m < 0 || (m === 0 && refDate.getDate() < b.getDate())) age -= 1;
      return age;
    };

    danhSach.forEach((hk, i) => {
      const errs = {};

      if (!hk.hoTen?.trim()) {
        errs.hoTen = 'Vui lòng nhập họ tên';
        isValid = false;
      } else if (!/^[A-Z\s'-]+$/.test(hk.hoTen.trim())) {
        errs.hoTen = 'Họ tên phải viết IN HOA, không dấu (chỉ ký tự A-Z)';
        isValid = false;
      }

      if (!hk.ngaySinh) {
        errs.ngaySinh = 'Vui lòng nhập ngày sinh';
        isValid = false;
      } else {
        const birthDate = new Date(`${hk.ngaySinh}T00:00:00`);
        if (birthDate >= today) {
          errs.ngaySinh = 'Ngày sinh phải trước ngày hiện tại';
          isValid = false;
        } else {
          const age = calcAge(hk.ngaySinh, flightDate);
          if (hk.loaiHanhKhach === 'NGUOI_LON' && age < 12) {
            errs.ngaySinh = `Người lớn phải từ 12 tuổi trở lên tính đến ngày bay (hiện ${age} tuổi)`;
            isValid = false;
          } else if (hk.loaiHanhKhach === 'TRE_EM' && (age < 2 || age >= 12)) {
            errs.ngaySinh = `Trẻ em phải từ 2 đến dưới 12 tuổi tính đến ngày bay (hiện ${age} tuổi)`;
            isValid = false;
          } else if (hk.loaiHanhKhach === 'EM_BE' && (age < 0 || age >= 2)) {
            errs.ngaySinh = `Em bé phải dưới 2 tuổi tính đến ngày bay (hiện ${age} tuổi)`;
            isValid = false;
          }
        }
      }

      if (hk.loaiHanhKhach === 'NGUOI_LON' && !hk.cmndPassport?.trim()) {
        errs.cmndPassport = 'Người lớn bắt buộc nhập số CMND/CCCD hoặc Passport';
        isValid = false;
      }

      // Khớp pattern BE: ^\+?[0-9 ]{8,20}$ — chỉ bắt buộc cho hành khách đầu tiên (người liên hệ/đặt vé)
      const phone = hk.soDienThoai?.trim() || '';
      if (i === 0 && !phone) {
        errs.soDienThoai = 'Vui lòng nhập số điện thoại liên hệ';
        isValid = false;
      } else if (phone && !/^\+?[0-9 ]{8,20}$/.test(phone)) {
        errs.soDienThoai = 'Số điện thoại không hợp lệ (8-20 chữ số)';
        isValid = false;
      }

      const email = hk.email?.trim() || '';
      if (i === 0 && !email) {
        errs.email = 'Vui lòng nhập email nhận vé';
        isValid = false;
      } else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errs.email = 'Email không hợp lệ';
        isValid = false;
      }

      if (Object.keys(errs).length > 0) {
        newErrors[i] = errs;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const buildBookingRequest = (hangVeId) => {
    const nguoiDat = danhSachHanhKhach[0] || {};
    return {
      hangVeId,
      emailNguoiDat: nguoiDat.email?.trim(),
      soDienThoaiNguoiDat: nguoiDat.soDienThoai?.trim(),
      hoTenNguoiDat: nguoiDat.hoTen?.trim(),
      soNguoiLon,
      soTreEm,
      soEmBe,
      hanhKhach: danhSachHanhKhach.map((hk) => ({
        hoTen: hk.hoTen.trim(),
        ngaySinh: hk.ngaySinh,
        gioiTinh: hk.gioiTinh,
        email: hk.email?.trim() || null,
        soDienThoai: hk.soDienThoai?.trim() || null,
        cmndPassport: hk.cmndPassport?.trim() || null,
        loaiHanhKhach: hk.loaiHanhKhach,
      })),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate(danhSachHanhKhach)) return;

    setSubmitting(true);
    setSubmitError(null);

    let bookingDi = null;
    try {
      bookingDi = await bookingService.createBooking(
        buildBookingRequest(chuyenDi.hangVeId)
      );

      let bookingVe = null;
      if (loaiVe === 'roundTrip' && chuyenVe?.hangVeId) {
        try {
          bookingVe = await bookingService.createBooking(
            buildBookingRequest(chuyenVe.hangVeId)
          );
        } catch (veErr) {
          // Rollback đơn chiều đi nếu chiều về thất bại để tránh giữ chỗ/trùng đơn
          if (bookingDi?.id) {
            await paymentService.cancelBooking(bookingDi.id).catch(() => {});
          }
          throw veErr;
        }
      }

      clearBookingDraft();

      navigate('/dat-ve/thanh-toan', {
        state: {
          bookingDi,
          bookingVe,
          chuyenDi,
          chuyenVe,
          soNguoiLon,
          soTreEm,
          soEmBe,
          loaiVe,
        },
        replace: true,
      });
    } catch (err) {
      if (err instanceof ApiError) {
        // Map chi tiết lỗi hành khách từ BE vào từng ô nhập liệu
        if (Array.isArray(err.details) && err.details.length > 0) {
          const mappedErrors = {};
          err.details.forEach((d) => {
            const match = /^hanhKhach\[(\d+)\]\.(.+)$/.exec(d.field || '');
            if (match) {
              const idx = Number(match[1]);
              const fieldName = match[2];
              mappedErrors[idx] = { ...(mappedErrors[idx] || {}), [fieldName]: d.message };
            }
          });
          if (Object.keys(mappedErrors).length > 0) {
            setErrors((prev) => ({ ...prev, ...mappedErrors }));
          }
        }

        if (err.status === 401 || err.code === 'UNAUTHORIZED') {
          setSubmitError({
            type: 'chuaDangNhap',
            message: 'Bạn cần đăng nhập tài khoản trước khi xác nhận đặt vé.',
          });
        } else if (err.code === 'CHUYEN_BAY_DA_KHOI_HANH' || err.code === 'CHUYEN_BAY_DA_HUY') {
          setSubmitError({
            type: 'gheChiem',
            message: err.message || 'Chuyến bay không còn khả dụng. Vui lòng chọn chuyến bay khác.',
          });
        } else if (err.code === 'GHE_DA_BI_CHIEM' || err.code === 'HET_CHO' || err.status === 409) {
          setSubmitError({
            type: 'gheChiem',
            message: err.message || 'Ghế vừa bị người khác đặt. Vui lòng quay lại chọn chuyến bay khác.',
          });
        } else if (err.code === 'NETWORK_ERROR') {
          setSubmitError({
            type: 'mang',
            message: 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra mạng và thử lại.',
          });
        } else {
          const detailMsg =
            Array.isArray(err.details) && err.details.length > 0
              ? err.details.map((d) => d.message).filter(Boolean).join(' · ')
              : null;
          setSubmitError({ type: 'khac', message: detailMsg || err.message });
        }
      } else {
        setSubmitError({ type: 'khac', message: 'Đã có lỗi xảy ra. Vui lòng thử lại.' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const tongTienHienThi =
    tongTien != null ? tongTien : chuyenDi?.tongGiaVe != null ? Number(chuyenDi.tongGiaVe) : null;

  return (
    <div className="w-full bg-[#f8fafc] min-h-screen">
      <div className="bg-[#0284c7] text-white px-4 py-5">
        <div className="max-w-6xl mx-auto">
          <button
            type="button"
            onClick={handleBackToFlights}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 mb-3 rounded-[8px] bg-white/15 hover:bg-white/25 text-white text-[12px] font-semibold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <span aria-hidden="true">←</span>
            Quay lại chọn chuyến bay
          </button>
          <h1 className="text-[20px] font-bold">Khai báo thông tin hành khách</h1>
          <p className="text-[12px] text-sky-100 mt-1">
            Vui lòng nhập thông tin chính xác như trên giấy tờ tùy thân khi bay.
          </p>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <div className="mb-6">
          <BookingStepper currentStep={2} onStepClick={handleBackToFlights} />
        </div>

        {submitError?.type === 'chuaDangNhap' && (
          <div className="bg-amber-50 border border-amber-300 rounded-[10px] p-4 mb-5 flex items-center justify-between gap-4 flex-wrap">
            <p className="font-semibold text-amber-800 text-[13px]">⚠️ {submitError.message}</p>
            <button
              type="button"
              onClick={() => navigate('/dang-nhap')}
              className="px-4 py-1.5 bg-[#0284c7] text-white text-[12px] font-semibold rounded-[6px] hover:bg-[#0369a1] transition cursor-pointer"
            >
              Đăng nhập ngay →
            </button>
          </div>
        )}

        {submitError?.type === 'gheChiem' && (
          <div className="bg-red-50 border border-red-300 rounded-[10px] p-4 mb-5 flex flex-col gap-2">
            <p className="font-semibold text-red-700">⚠️ {submitError.message}</p>
            <button
              type="button"
              onClick={handleBackToFlights}
              className="text-[13px] text-[#0284c7] font-semibold hover:underline cursor-pointer self-start"
            >
              ← Quay lại chọn chuyến bay khác
            </button>
          </div>
        )}

        {submitError && !['gheChiem', 'chuaDangNhap'].includes(submitError.type) && (
          <div className="bg-red-50 border border-red-300 rounded-[10px] p-4 mb-5">
            <p className="text-red-700 text-[13px]">⚠️ {submitError.message}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="flex gap-6 flex-col lg:flex-row items-start">
            <div className="flex-1 min-w-0">
              {/* Khung điền nhanh thông tin từ hồ sơ */}
              {!authLoading && isAuthenticated && user ? (
                <div className="bg-[#f0f9ff] border border-[#bae6fd] rounded-[12px] p-4 mb-4">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="min-w-0">
                      <p className="text-[13px] font-bold text-[#0c4a6e]">
                        Điền nhanh từ hồ sơ cá nhân
                      </p>
                      <p className="text-[12px] text-[#0369a1] mt-0.5 break-words">
                        Tài khoản: <span className="font-semibold">{user.hoTen || user.email}</span> · Chỉ áp dụng cho hành khách 1 (người liên hệ) khi bạn nhấn nút.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickFillFromProfile}
                      disabled={quickFilling}
                      className="px-4 py-2 bg-[#0284c7] hover:bg-[#0369a1] text-white text-[12px] font-semibold rounded-[8px] inline-flex items-center gap-2 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                    >
                      {quickFilling ? (
                        <>
                          <span className="size-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Đang tải hồ sơ...
                        </>
                      ) : (
                        <>
                          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                          </svg>
                          Điền nhanh từ hồ sơ
                        </>
                      )}
                    </button>
                  </div>

                  {quickFillNotice && (
                    <div
                      role={quickFillNotice.type === 'error' ? 'alert' : 'status'}
                      className={`mt-3 rounded-[8px] border px-3 py-2 text-[12px] flex items-start justify-between gap-3 ${
                        quickFillNotice.type === 'success'
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : quickFillNotice.type === 'error'
                            ? 'bg-red-50 border-red-200 text-red-700'
                            : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      <div>
                        <p>
                          {quickFillNotice.message}
                          {quickFillNotice.showProfileLink && (
                            <>
                              {' '}
                              Vui lòng bổ sung thủ công hoặc{' '}
                              <Link to="/tai-khoan" className="font-semibold underline hover:opacity-80">
                                cập nhật hồ sơ
                              </Link>
                              .
                            </>
                          )}
                        </p>
                        {quickFillNotice.nameNormalized && (
                          <p className="mt-1 text-[11px] opacity-90">
                            Lưu ý: Họ tên đã được tự động chuyển sang IN HOA không dấu để khớp quy định đặt vé.
                          </p>
                        )}
                        {quickFillNotice.usedFallback && (
                          <p className="mt-1 text-[11px] opacity-90">
                            Đang sử dụng dữ liệu hồ sơ đã lưu do chưa làm mới được từ máy chủ.
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuickFillNotice(null)}
                        aria-label="Đóng thông báo"
                        className="shrink-0 opacity-70 hover:opacity-100 cursor-pointer px-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              ) : !authLoading ? (
                <div className="bg-white border border-[#e2e8f0] rounded-[12px] px-4 py-3 mb-4 flex items-center justify-between gap-3 flex-wrap">
                  <p className="text-[12px] text-[#475569]">
                    Bạn đã có tài khoản? Đăng nhập để điền nhanh thông tin hành khách từ hồ sơ cá nhân.
                  </p>
                  <Link
                    to="/dang-nhap"
                    className="text-[12px] font-semibold text-[#0284c7] hover:text-[#0369a1] hover:underline shrink-0"
                  >
                    Đăng nhập →
                  </Link>
                </div>
              ) : null}

              <PassengerForm
                soNguoiLon={soNguoiLon}
                soTreEm={soTreEm}
                soEmBe={soEmBe}
                baggageOptionsDi={baggageOptionsDi}
                baggageOptionsVe={loaiVe === 'roundTrip' ? baggageOptionsVe : []}
                onPassengersChange={setDanhSachHanhKhach}
                errors={errors}
                quickFillRequest={quickFillRequest}
              />

              <label className="flex items-start gap-3 mt-5 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  className="mt-0.5 size-4 rounded text-[#0284c7] focus:ring-[#0284c7] cursor-pointer"
                />
                <span className="text-[13px] text-[#334155]">
                  Tôi đã kiểm tra thông tin và đồng ý với điều kiện vận chuyển của hãng hàng không.
                </span>
              </label>

              <div className="flex items-center justify-between mt-6 gap-4 flex-wrap">
                <button
                  type="button"
                  onClick={handleBackToFlights}
                  className="px-5 py-2.5 text-[13px] font-semibold text-[#475569] bg-white border border-[#cbd5e1] rounded-[8px] hover:bg-[#f1f5f9] transition cursor-pointer inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
                >
                  <span aria-hidden="true">←</span>
                  Quay lại chọn chuyến bay
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#0284c7] hover:bg-[#0369a1] text-white text-[13px] font-semibold rounded-[8px] flex items-center gap-2 transition cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {submitting ? (
                    <>
                      <span className="size-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Đang xử lý...
                    </>
                  ) : (
                    '→ Tiến hành Đặt vé'
                  )}
                </button>
              </div>
            </div>

            <div className="w-full lg:w-[320px] shrink-0 flex flex-col gap-4 lg:sticky lg:top-4">
              <TripSummaryCard
                chuyenDi={chuyenDi}
                chuyenVe={chuyenVe}
                loaiVe={loaiVe}
                onBackToFlights={handleBackToFlights}
              />
              <PaymentSummaryCard
                chuyenDi={chuyenDi}
                chuyenVe={chuyenVe}
                loaiVe={loaiVe}
                soNguoiLon={soNguoiLon}
                soTreEm={soTreEm}
                soEmBe={soEmBe}
                tongTien={tongTienHienThi}
              />
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
