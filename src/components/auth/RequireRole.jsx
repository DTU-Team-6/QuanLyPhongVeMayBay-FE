import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Loading from '../common/Loading';

/**
 * Bảo vệ route theo vai trò người dùng.
 * Không render AdminShell trong khi đang kiểm tra phiên hoặc khi bị từ chối quyền.
 */
export default function RequireRole({ allowedRoles = [], children }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4">
        <Loading message="Đang kiểm tra quyền truy cập..." />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/dang-nhap" replace state={{ from: location }} />;
  }

  const hasRole = allowedRoles.length === 0 || allowedRoles.includes(user.vaiTro);
  if (!hasRole) {
    const canGoToWorkspace = user.vaiTro === 'ADMIN' || user.vaiTro === 'NHAN_VIEN';

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12 font-['Inter',sans-serif]">
        <div
          role="alert"
          className="w-full max-w-[460px] rounded-2xl border border-[#e2e8f0] bg-white p-8 text-center shadow-sm"
        >
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="size-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 9v3.75m0 3.75h.008v.008H12v-.008ZM10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
              />
            </svg>
          </div>
          <p className="inline-block rounded-full bg-red-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-red-700">
            403 • Từ chối truy cập
          </p>
          <h1 className="mt-3 text-2xl font-bold text-[#0f172a]">
            Không có quyền truy cập
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#64748b]">
            Tài khoản hiện tại không có quyền mở trang này. Vui lòng quay lại trang chủ hoặc
            liên hệ quản trị viên nếu bạn cần được cấp quyền.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg bg-[#0284c7] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0369a1] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
            >
              Quay lại Trang chủ
            </Link>
            {canGoToWorkspace && (
              <Link
                to="/quan-ly"
                className="inline-flex items-center justify-center rounded-lg border border-[#cbd5e1] bg-white px-5 py-2.5 text-sm font-semibold text-[#334155] transition hover:bg-[#f8fafc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284c7]"
              >
                Về trang quản lý
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return children;
}
