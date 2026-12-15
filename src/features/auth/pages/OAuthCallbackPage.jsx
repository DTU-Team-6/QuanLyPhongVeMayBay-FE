import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';

const errorMessages = {
  EMAIL_ALREADY_REGISTERED: 'Email này đã được đăng ký. Vui lòng sử dụng cách đăng nhập cũ.',
  OAUTH_PROFILE_INVALID: 'Không nhận được email hoặc thông tin hợp lệ từ nhà cung cấp.',
  ACCOUNT_INACTIVE: 'Tài khoản đã bị khóa hoặc chưa được kích hoạt.',
  OAUTH_REQUEST_EXPIRED: 'Phiên đăng nhập đã hết hạn. Vui lòng bấm lại nút Google hoặc Facebook.',
  OAUTH_ACCESS_DENIED: 'Bạn đã hủy đăng nhập với nhà cung cấp.',
  OAUTH_FAILED: 'Đăng nhập với nhà cung cấp không thành công. Vui lòng thử lại.',
};

function getOAuthDestination() {
  const next = sessionStorage.getItem('oauth-login-next');
  return next?.startsWith('/') && !next.startsWith('//') && !next.includes('\\') ? next : null;
}

export default function OAuthCallbackPage() {
  const { finishOAuthLogin } = useAuth();
  const navigate = useNavigate();
  const { search } = useLocation();
  const [safeNext] = useState(getOAuthDestination);

  useEffect(() => {
    let active = true;
    const complete = async () => {
      const loginPath = safeNext ? `/dang-nhap?${new URLSearchParams({ next: safeNext })}` : '/dang-nhap';
      try {
        const error = new URLSearchParams(search).get('error');
        if (error) {
          sessionStorage.removeItem('oauth-login-next');
          navigate(loginPath, {
            replace: true,
            state: { message: Object.hasOwn(errorMessages, error) ? errorMessages[error] : errorMessages.OAUTH_FAILED },
          });
          return;
        }
        const user = await finishOAuthLogin();
        if (!active) return;
        sessionStorage.removeItem('oauth-login-next');
        navigate(safeNext || (user.vaiTro === 'KHACH_HANG' ? '/' : '/quan-ly-ban-ve'), { replace: true });
      } catch (error) {
        if (!active) return;
        sessionStorage.removeItem('oauth-login-next');
        navigate(loginPath, {
          replace: true,
          state: { message: error.message || 'Không thể xác nhận đăng nhập. Vui lòng thử lại.' },
        });
      }
    };
    complete();
    return () => { active = false; };
  }, [finishOAuthLogin, navigate, safeNext, search]);

  return <p role="status" className="p-8 text-center text-sm text-[#475569]">Đang xác nhận đăng nhập...</p>;
}
