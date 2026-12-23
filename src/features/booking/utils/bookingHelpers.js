export const BOOKING_DRAFT_STORAGE_KEY = 'vanviet_booking_draft_v1';
const DRAFT_MAX_AGE_MS = 2 * 60 * 60 * 1000; // 2 giờ
const VALID_GENDERS = new Set(['Nam', 'Nu', 'Khac']);

export const QUICK_FILL_FIELDS = [
  { key: 'hoTen', label: 'họ và tên' },
  { key: 'gioiTinh', label: 'giới tính' },
  { key: 'ngaySinh', label: 'ngày sinh' },
  { key: 'cmndPassport', label: 'CMND/Passport' },
  { key: 'soDienThoai', label: 'số điện thoại' },
  { key: 'email', label: 'email' },
];

/**
 * Trích xuất ngày YYYY-MM-DD từ nhiều định dạng thời gian chuyến bay khác nhau.
 */
export function extractLocalDate(raw) {
  if (!raw) return '';

  if (Array.isArray(raw) && raw.length >= 3) {
    const [y, m, d] = raw;
    if (!Number.isFinite(Number(y)) || !Number.isFinite(Number(m)) || !Number.isFinite(Number(d))) {
      return '';
    }
    return `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  let dateStr = '';
  let timeZone = '';
  if (typeof raw === 'string') {
    dateStr = raw.trim();
  } else if (typeof raw === 'object') {
    dateStr = String(
      raw.dateTime || raw.thoiGianDiaPhuong || raw.gioDiaPhuong || raw.iso || raw.value || ''
    ).trim();
    timeZone = typeof raw.timeZone === 'string' ? raw.timeZone.trim() : '';
  }

  if (!dateStr) return '';

  // Nếu chuỗi có offset/Z và có timeZone thì định dạng theo múi giờ chuyến bay
  if (/[zZ]|[+-]\d{2}:\d{2}$/.test(dateStr) && timeZone) {
    const parsed = new Date(dateStr);
    if (!Number.isNaN(parsed.getTime())) {
      try {
        return new Intl.DateTimeFormat('en-CA', {
          timeZone,
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).format(parsed);
      } catch {
        // Fallback cắt chuỗi bên dưới nếu múi giờ không hợp lệ
      }
    }
  }

  const match = /^(\d{4}-\d{2}-\d{2})/.exec(dateStr);
  return match ? match[1] : '';
}

/**
 * Tạo đường dẫn quay lại trang tìm kiếm chuyến bay, ưu tiên giữ nguyên query params ban đầu.
 */
export function buildFlightSearchPath({
  searchQuery = '',
  chuyenDi = null,
  chuyenVe = null,
  soNguoiLon = 1,
  soTreEm = 0,
  soEmBe = 0,
  loaiVe = 'oneWay',
} = {}) {
  const cleanedQuery = typeof searchQuery === 'string' ? searchQuery.trim().replace(/^\?/, '') : '';
  if (cleanedQuery) {
    const params = new URLSearchParams(cleanedQuery);
    if (!params.has('soNguoiLon') && soNguoiLon) params.set('soNguoiLon', String(soNguoiLon));
    if (!params.has('soTreEm')) params.set('soTreEm', String(soTreEm || 0));
    if (!params.has('soEmBe')) params.set('soEmBe', String(soEmBe || 0));
    if (!params.has('loaiVe') && loaiVe) params.set('loaiVe', loaiVe);
    const qs = params.toString();
    return qs ? `/chuyen-bay?${qs}` : '/chuyen-bay';
  }

  const maDi = chuyenDi?.sanBayDi?.maSanBay;
  const maDen = chuyenDi?.sanBayDen?.maSanBay;
  if (maDi && maDen) {
    const params = new URLSearchParams();
    params.set('maDi', maDi);
    params.set('maDen', maDen);

    const ngayDi = extractLocalDate(chuyenDi?.thoiGianKhoiHanh);
    if (ngayDi) params.set('ngayDi', ngayDi);

    const normalizedLoaiVe = loaiVe === 'roundTrip' ? 'roundTrip' : 'oneWay';
    params.set('loaiVe', normalizedLoaiVe);
    params.set('soNguoiLon', String(soNguoiLon || 1));
    params.set('soTreEm', String(soTreEm || 0));
    params.set('soEmBe', String(soEmBe || 0));

    if (normalizedLoaiVe === 'roundTrip' && chuyenVe) {
      const ngayVe = extractLocalDate(chuyenVe?.thoiGianKhoiHanh);
      if (ngayVe) params.set('ngayVe', ngayVe);
    }

    return `/chuyen-bay?${params.toString()}`;
  }

  return '/chuyen-bay';
}

function getSafeStorage(storage) {
  if (storage) return storage;
  if (typeof window !== 'undefined' && window.sessionStorage) {
    return window.sessionStorage;
  }
  return null;
}

/**
 * Lưu tạm context chuyến bay đã chọn để tránh mất dữ liệu khi reload trang /dat-ve/hanh-khach.
 */
export function saveBookingDraft(draft, storage) {
  const store = getSafeStorage(storage);
  if (!store || !draft?.chuyenDi) return false;
  try {
    const payload = {
      chuyenDi: draft.chuyenDi,
      chuyenVe: draft.chuyenVe || null,
      soNguoiLon: Number(draft.soNguoiLon) || 1,
      soTreEm: Number(draft.soTreEm) || 0,
      soEmBe: Number(draft.soEmBe) || 0,
      loaiVe: draft.loaiVe === 'roundTrip' ? 'roundTrip' : 'oneWay',
      tongTien: draft.tongTien ?? null,
      searchQuery: typeof draft.searchQuery === 'string' ? draft.searchQuery : '',
      selectedAirlines: Array.isArray(draft.selectedAirlines) ? draft.selectedAirlines : [],
      sortKey: typeof draft.sortKey === 'string' ? draft.sortKey : 'deXuat',
      currentLeg: draft.currentLeg === 've' ? 've' : 'di',
      savedAt: Date.now(),
    };
    store.setItem(BOOKING_DRAFT_STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Đọc tạm context chuyến bay đã chọn; trả về null nếu không có, hỏng hoặc quá hạn.
 */
export function loadBookingDraft(storage, now = Date.now()) {
  const store = getSafeStorage(storage);
  if (!store) return null;
  try {
    const raw = store.getItem(BOOKING_DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !parsed.chuyenDi) return null;
    if (typeof parsed.savedAt === 'number' && now - parsed.savedAt > DRAFT_MAX_AGE_MS) {
      store.removeItem(BOOKING_DRAFT_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Xóa draft đặt vé sau khi tạo đơn đặt chỗ thành công.
 */
export function clearBookingDraft(storage) {
  const store = getSafeStorage(storage);
  if (!store) return;
  try {
    store.removeItem(BOOKING_DRAFT_STORAGE_KEY);
  } catch {
    // Bỏ qua lỗi storage bị chặn
  }
}

/**
 * Chuẩn hóa họ tên tiếng Việt thành IN HOA không dấu khớp rule BE/FE /^[A-Z\s'-]+$/.
 */
export function normalizePassengerName(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toUpperCase()
    .replace(/[^A-Z\s'-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned;
}

/**
 * Chuyển thông tin hồ sơ tài khoản sang dữ liệu hành khách đầu tiên (người lớn/liên hệ).
 * Chỉ trả về các trường có dữ liệu hợp lệ để không ghi đè dữ liệu người dùng đã nhập bằng rỗng.
 */
export function mapProfileToPassenger(profile) {
  const values = {};
  const filledFields = [];
  const missingFields = [];
  let nameNormalized = false;

  const rawName = typeof profile?.hoTen === 'string' ? profile.hoTen.trim() : '';
  const normalizedName = normalizePassengerName(rawName);
  if (normalizedName) {
    values.hoTen = normalizedName;
    filledFields.push({ key: 'hoTen', label: 'họ và tên' });
    nameNormalized = rawName.toUpperCase() !== normalizedName;
  } else {
    missingFields.push({ key: 'hoTen', label: 'họ và tên' });
  }

  const rawGender = typeof profile?.gioiTinh === 'string' ? profile.gioiTinh.trim() : '';
  if (VALID_GENDERS.has(rawGender)) {
    values.gioiTinh = rawGender;
    filledFields.push({ key: 'gioiTinh', label: 'giới tính' });
  } else {
    missingFields.push({ key: 'gioiTinh', label: 'giới tính' });
  }

  const rawDob = typeof profile?.ngaySinh === 'string' ? profile.ngaySinh.trim() : '';
  const dobMatch = /^(\d{4}-\d{2}-\d{2})/.exec(rawDob);
  if (dobMatch) {
    values.ngaySinh = dobMatch[1];
    filledFields.push({ key: 'ngaySinh', label: 'ngày sinh' });
  } else {
    missingFields.push({ key: 'ngaySinh', label: 'ngày sinh' });
  }

  const rawIdentity = typeof profile?.cmndPassport === 'string' ? profile.cmndPassport.trim() : '';
  if (rawIdentity) {
    values.cmndPassport = rawIdentity;
    filledFields.push({ key: 'cmndPassport', label: 'CMND/Passport' });
  } else {
    missingFields.push({ key: 'cmndPassport', label: 'CMND/Passport' });
  }

  const rawPhone = typeof profile?.soDienThoai === 'string' ? profile.soDienThoai.trim() : '';
  if (rawPhone) {
    values.soDienThoai = rawPhone;
    filledFields.push({ key: 'soDienThoai', label: 'số điện thoại' });
  } else {
    missingFields.push({ key: 'soDienThoai', label: 'số điện thoại' });
  }

  const rawEmail = typeof profile?.email === 'string' ? profile.email.trim() : '';
  if (rawEmail) {
    values.email = rawEmail;
    filledFields.push({ key: 'email', label: 'email' });
  } else {
    missingFields.push({ key: 'email', label: 'email' });
  }

  return { values, filledFields, missingFields, nameNormalized };
}

/**
 * Gộp dữ liệu hồ sơ vào hành khách người lớn đầu tiên mà không ghi đè các trường hồ sơ bị thiếu
 * và không chạm vào hành khách khác hoặc lựa chọn hành lý.
 */
export function mergeProfileIntoPassengers(passengers, profileValues) {
  if (!Array.isArray(passengers) || passengers.length === 0 || !profileValues || typeof profileValues !== 'object') {
    return { nextPassengers: passengers, targetIndex: -1, appliedKeys: [] };
  }

  const adultIdx = passengers.findIndex((p) => p?.loaiHanhKhach === 'NGUOI_LON');
  const targetIndex = adultIdx >= 0 ? adultIdx : 0;
  const appliedKeys = Object.keys(profileValues).filter(
    (key) => typeof profileValues[key] === 'string' && profileValues[key].trim() !== ''
  );

  if (appliedKeys.length === 0) {
    return { nextPassengers: passengers, targetIndex, appliedKeys: [] };
  }

  const patch = {};
  appliedKeys.forEach((key) => {
    patch[key] = profileValues[key];
  });

  const nextPassengers = passengers.map((p, idx) =>
    idx === targetIndex ? { ...p, ...patch } : p
  );

  return { nextPassengers, targetIndex, appliedKeys };
}

/**
 * Khôi phục chuyến bay đã chọn khi quay lại FlightSearchPage nếu khớp tuyến/loại vé hiện tại.
 */
export function resolveRestoredSelection(restoreSelection, { maDi, maDen, loaiVe } = {}) {
  if (!restoreSelection || typeof restoreSelection !== 'object') {
    return { di: null, ve: null };
  }

  const matchesRoute = (flight, expectedFrom, expectedTo) => {
    if (!flight) return false;
    const from = flight.sanBayDi?.maSanBay;
    const to = flight.sanBayDen?.maSanBay;
    if (expectedFrom && from && from !== expectedFrom) return false;
    if (expectedTo && to && to !== expectedTo) return false;
    return true;
  };

  const di = matchesRoute(restoreSelection.di, maDi, maDen) ? restoreSelection.di : null;
  const ve =
    loaiVe === 'roundTrip' && matchesRoute(restoreSelection.ve, maDen, maDi)
      ? restoreSelection.ve
      : null;

  return { di, ve };
}
