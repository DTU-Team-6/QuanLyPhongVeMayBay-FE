const STORAGE_KEY = 'booking-itinerary-after-login';
export const PASSENGER_PAGE = '/dat-ve/hanh-khach';

export function bookingLoginPath(itinerary) {
  if (!itinerary?.chuyenDi) return '/dang-nhap';
  try {
    const { chuyenDi, chuyenVe, soNguoiLon, soTreEm, soEmBe, loaiVe, tongTien, maYeuCau } = itinerary;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({
      chuyenDi, chuyenVe, soNguoiLon, soTreEm, soEmBe, loaiVe, tongTien, maYeuCau,
    }));
    return `/dang-nhap?next=${encodeURIComponent(`${PASSENGER_PAGE}?tiep-tuc=1`)}`;
  } catch {
    return '/dang-nhap';
  }
}

export function readBookingAfterLogin() {
  try {
    const itinerary = JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    return itinerary?.chuyenDi?.hangVeId ? itinerary : null;
  } catch {
    return null;
  }
}

export function clearBookingAfterLogin() {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Trang vẫn có lịch trình trong trạng thái điều hướng.
  }
}
