import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import authService from '../../../services/authService';

export default function ForgotPasswordPage() {
  const location = useLocation();
  const [email, setEmail] = useState(() => location.state?.email || '');
  const [code, setCode] = useState('');
  const navigate = useNavigate();
  const [pending, setPending] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const handleSend = async (event) => {
    if (pending) return;
    if (!event.currentTarget.form.elements.email.reportValidity()) return;
    setPending('send');
    setError('');
    setNotice('');
    try {
      await authService.forgotPassword(email.trim());
      setCode('');
      setNotice('Nếu tài khoản phù hợp tồn tại, mã xác nhận sẽ được gửi qua email.');
    } catch (requestError) {
      setError(requestError.message || 'Không thể gửi yêu cầu. Vui lòng thử lại.');
    } finally {
      setPending('');
    }
  };

  const handleVerify = async (event) => {
    event.preventDefault();
    if (pending) return;
    setPending('verify');
    setError('');
    try {
      await authService.verifyResetCode(email.trim(), code);
      navigate('/dat-lai-mat-khau', { state: { email: email.trim(), verified: true } });
    } catch (requestError) {
      setError(requestError.code === 'PASSWORD_RESET_INVALID'
        ? 'Mã không hợp lệ hoặc đã hết hạn. Vui lòng kiểm tra hoặc yêu cầu mã mới.'
        : requestError.message || 'Không thể xác nhận mã. Vui lòng thử lại.');
    } finally {
      setPending('');
    }
  };

  return (
    <section className="w-full flex-1 bg-[#f8fafc] px-4 py-10 md:px-6">
      <div className="mx-auto w-full max-w-[480px] rounded-2xl border border-[#dce5ef] bg-white p-6 shadow-sm">
        <h1 className="text-center text-[26px] font-bold text-[#0f172a]">Quên mật khẩu</h1>
        <p className="mt-2 text-center text-sm text-[#64748b]">Nhập email đã đăng ký để nhận mã đặt lại mật khẩu.</p>
        <form onSubmit={handleVerify} className="mt-6 space-y-4">
          <label className="block text-sm font-semibold text-[#334155]">
            Email
            <input type="email" name="email" autoComplete="email" maxLength={100} required value={email}
              onChange={(event) => { setEmail(event.target.value); setNotice(''); setError(''); }} disabled={Boolean(pending)}
              className="mt-2 h-12 w-full rounded-[8px] border border-[#cbd5e1] px-3 text-base font-normal text-[#0f172a] focus:border-[#0284c7] focus:outline-none" />
          </label>
          <button type="button" onClick={handleSend} disabled={Boolean(pending)} className="h-12 w-full rounded-[8px] border border-[#0284c7] text-sm font-semibold text-[#0284c7] hover:bg-[#eff6ff] disabled:opacity-70">
            {pending === 'send' ? 'Đang gửi...' : 'Gửi mã xác nhận'}
          </button>
          {notice && <p role="status" className="rounded-lg bg-[#eff6ff] px-3 py-2 text-sm text-[#075985]">{notice}</p>}
          <label className="block text-sm font-semibold text-[#334155]">
            Mã xác nhận
            <input type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code}
              onChange={(event) => { setCode(event.target.value); setError(''); }} disabled={Boolean(pending)}
              className="mt-2 h-12 w-full rounded-[8px] border border-[#cbd5e1] px-3 text-base font-normal text-[#0f172a] focus:border-[#0284c7] focus:outline-none" />
          </label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <button type="submit" disabled={Boolean(pending)} className="h-12 w-full rounded-[8px] bg-[#0284c7] text-sm font-semibold text-white hover:bg-[#0369a1] disabled:opacity-70">
            {pending === 'verify' ? 'Đang xác nhận...' : 'Xác nhận mã'}
          </button>
        </form>
        <Link to="/dang-nhap" className="mt-5 block text-center text-sm font-semibold text-[#0284c7] hover:underline">Quay lại đăng nhập</Link>
      </div>
    </section>
  );
}
