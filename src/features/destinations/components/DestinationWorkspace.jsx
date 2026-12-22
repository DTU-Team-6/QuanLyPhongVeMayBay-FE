import { Link, useLocation } from 'react-router-dom';
import AdminShell from '../../../components/layout/AdminShell';
import Loading from '../../../components/common/Loading';
import { useAuth } from '../../../context/AuthContext';

/** Chỉ mount màn hình và AdminShell sau khi xác nhận đúng vai trò. */
export default function DestinationWorkspace({ allowedRoles = ['ADMIN', 'NHAN_VIEN'], children }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const permitted = allowedRoles.includes(user?.vaiTro);
  const adminOnly = allowedRoles.length === 1 && allowedRoles[0] === 'ADMIN';
  const isStaff = user?.vaiTro === 'NHAN_VIEN';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4">
        <Loading message="Đang kiểm tra quyền truy cập…" />
      </div>
    );
  }

  if (!permitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12">
        <div role="alert" className="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Không có quyền truy cập</h1>
          <p className="mt-3 text-sm text-slate-600">
            {adminOnly
              ? 'Chức năng thêm điểm đến chỉ dành cho quản trị viên.'
              : 'Chức năng dành cho nhân viên và quản trị viên.'}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {user ? (
              <Link
                to={adminOnly && isStaff ? '/quan-ly-diem-den' : '/'}
                className="inline-flex items-center justify-center rounded-lg bg-sky-600 hover:bg-sky-700 px-4 py-2 text-sm font-semibold text-white"
              >
                {adminOnly && isStaff ? 'Quay lại danh sách điểm đến' : 'Quay lại Trang chủ'}
              </Link>
            ) : (
              <Link
                to={`/dang-nhap?next=${encodeURIComponent(pathname)}`}
                className="inline-flex items-center justify-center rounded-lg bg-sky-600 hover:bg-sky-700 px-4 py-2 text-sm font-semibold text-white"
              >
                Đăng nhập bằng tài khoản được cấp quyền
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminShell user={user} activeKey="destinations">
      <div key={user.id}>{children}</div>
    </AdminShell>
  );
}
