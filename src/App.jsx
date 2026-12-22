import { RouterProvider } from 'react-router-dom';
import { Suspense, useEffect } from 'react';
import Loading from './components/common/Loading';
import { AuthProvider, useAuth } from './context/AuthContext';
import router from './app/routes';
import { bookingLoginPath, PASSENGER_PAGE } from './features/booking/bookingResume';

function AuthRouter() {
  const { sessionExpired, clearSessionExpired } = useAuth();

  useEffect(() => {
    if (sessionExpired) {
      clearSessionExpired();
      const current = router.state.location;
      const loginPath = current.pathname === PASSENGER_PAGE ? bookingLoginPath(current.state) : '/dang-nhap';
      router.navigate(loginPath, {
        replace: true,
        state: { message: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' },
      });
    }
  }, [sessionExpired, clearSessionExpired]);

  useEffect(() => {
    const handleLoginOtherTab = (event) => {
      if (!['/dang-nhap', '/dang-ky'].includes(router.state.location.pathname)) return;
      const next = new URLSearchParams(router.state.location.search).get('next');
      router.navigate(next?.startsWith('/') && !next.startsWith('//')
        ? next
        : event.detail.vaiTro === 'KHACH_HANG' ? '/' : '/quan-ly-ban-ve', { replace: true });
    };
    window.addEventListener('auth-login-other-tab', handleLoginOtherTab);
    return () => window.removeEventListener('auth-login-other-tab', handleLoginOtherTab);
  }, []);

  return (
    <Suspense fallback={<Loading message="Đang tải trang..." />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AuthRouter />
    </AuthProvider>
  );
}

