import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../context/AuthContext';
import authService from '../../../services/authService';
import { validatePassword } from '../authValidation';

function PasswordField({ id, label, value, onChange, disabled }) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-[#334155]">{label}</label>
      <div className="relative mt-2">
        <input id={id} className="h-12 w-full rounded-[8px] border border-[#cbd5e1] px-3 pr-12 text-base font-normal text-[#0f172a] focus:border-[#0284c7] focus:outline-none"
          type={visible ? 'text' : 'password'} autoComplete="new-password" required value={value}
          onChange={onChange} disabled={disabled} />
        <button type="button" onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Ẩn' : 'Hiện'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-[#64748b]">
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
            {visible ? (
              <>
                <path d="M2.5 12s3.2-6 9.5-6 9.5 6 9.5 6-3.2 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.7" />
                <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
              </>
            ) : (
              <>
                <path d="m3 3 18 18M10.6 6.2A10.7 10.7 0 0 1 12 6c6.3 0 9.5 6 9.5 6a16 16 0 0 1-3.2 3.8M6.2 6.9C3.8 8.5 2.5 12 2.5 12s3.2 6 9.5 6c1 0 1.9-.2 2.7-.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [legacyLink] = useState(() => Boolean(location.hash));
  const email = location.state?.email || '';
  const verified = !legacyLink && location.state?.verified === true && Boolean(email);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [resetInvalid, setResetInvalid] = useState(false);

  useEffect(() => {
    if (location.hash) navigate(location.pathname, { replace: true, state: location.state });
  }, [location.hash, location.pathname, location.state, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (pending || !verified) return;
    const passwordError = validatePassword(password);
    if (passwordError || password !== confirmation) {
      setError(passwordError || 'Mật khẩu xác nhận chưa khớp.');
      return;
    }
    setPending(true);
    setError('');
    setResetInvalid(false);
    try {
      await authService.resetPassword(email, password);
      const message = `Đặt lại mật khẩu cho ${email.trim()} thành công.`;
      const destination = user
        ? (user.vaiTro === 'KHACH_HANG' ? '/tai-khoan/doi-mat-khau' : '/quan-ly/doi-mat-khau')
        : '/dang-nhap';
      navigate(destination, { replace: true, state: { message: user ? message : `${message} Vui lòng đăng nhập.` } });
    } catch (requestError) {
      setResetInvalid(requestError.code === 'PASSWORD_RESET_INVALID');
      setError(requestError.code === 'PASSWORD_RESET_INVALID'
        ? 'Mã không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra hoặc yêu cầu mã mới.'
        : requestError.code === 'PASSWORD_UNCHANGED'
          ? 'Mật khẩu mới phải khác mật khẩu hiện tại.'
          : requestError.message || 'Không thể đặt lại mật khẩu. Vui lòng thử lại.');
    } finally {
      setPending(false);
    }
  };

  return (
    <section className="w-full flex-1 bg-[#f8fafc] px-4 py-10 md:px-6">
      <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-[#dce5ef] bg-white p-6 shadow-sm">
        <h1 className="text-center text-[26px] font-bold text-[#0f172a]">Đặt lại mật khẩu</h1>
        {!verified && <p role="alert" className="mt-2 text-sm text-red-700">
          {legacyLink ? 'Liên kết cũ không còn hiệu lực. Vui lòng yêu cầu mã mới.' : 'Vui lòng xác nhận mã email trước khi đặt lại mật khẩu.'}
        </p>}
        {verified && <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <PasswordField id="new-password" label="Mật khẩu mới" value={password}
            onChange={(event) => setPassword(event.target.value)} disabled={pending} />
          <p className="text-sm text-[#64748b]">Ít nhất 8 ký tự, có chữ hoa, chữ thường và số.</p>
          <PasswordField id="confirm-password" label="Xác nhận mật khẩu mới" value={confirmation}
            onChange={(event) => setConfirmation(event.target.value)} disabled={pending} />
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={pending} className="h-12 w-full rounded-[8px] bg-[#0284c7] text-sm font-semibold text-white hover:bg-[#0369a1] disabled:opacity-70">
            {pending ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
          </button>
        </form>}
        {(!verified || resetInvalid) && <Link to="/quen-mat-khau" state={{ email }} className="mt-5 block text-center text-sm font-semibold text-[#0284c7] hover:underline">
          Quay lại quên mật khẩu
        </Link>}
      </div>
    </section>
  );
}
