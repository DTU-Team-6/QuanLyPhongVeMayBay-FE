import { useEffect, useRef, useState } from 'react';
import authService from '../../../services/authService';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const STEPS = [
  { key: 'email', label: 'Nhập email' },
  { key: 'code', label: 'Xác nhận mã' },
  { key: 'password', label: 'Mật khẩu mới' },
];

function EyeIcon({ visible }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-4">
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
  );
}

function getFriendlyError(error, fallback) {
  if (error?.code === 'MAIL_UNAVAILABLE' || error?.status === 503) {
    return 'Hệ thống email khôi phục hiện chưa sẵn sàng hoặc chưa được cấu hình. Vui lòng thử lại sau hoặc liên hệ hỗ trợ.';
  }
  if (error?.code === 'PASSWORD_RESET_RATE_LIMITED' || error?.status === 429) {
    return 'Bạn đã gửi quá nhiều yêu cầu. Vui lòng đợi một lát rồi thử lại.';
  }
  if (error?.code === 'PASSWORD_RESET_INVALID') {
    return 'Mã khôi phục không hợp lệ hoặc đã hết hạn.';
  }
  if (error?.code === 'PASSWORD_UNCHANGED') {
    return 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  }
  if (error?.code === 'PASSWORD_TOO_LONG') {
    return 'Mật khẩu không được vượt quá 72 byte khi mã hóa.';
  }
  if (error?.code === 'NETWORK_ERROR') {
    return 'Không thể kết nối Backend. Vui lòng kiểm tra mạng và thử lại.';
  }
  if (error?.code === 'VALIDATION_ERROR') {
    const detailMessage = error.details?.map((detail) => detail.message).filter(Boolean).join(' ');
    if (detailMessage) return detailMessage;
  }
  return error?.message || fallback;
}

export default function ForgotPasswordModal({ isOpen = true, onClose, initialEmail = '', onSuccess }) {
  const dialogRef = useRef(null);
  const busyRef = useRef(false);
  const [step, setStep] = useState('email');
  const [email, setEmail] = useState((initialEmail || '').trim());
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [notice, setNotice] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);

  const resetState = (nextEmail) => {
    setStep('email');
    setEmail((nextEmail || '').trim());
    setCode('');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setNotice('');
    setErrorMessage('');
    setIsSubmitting(false);
    setIsResending(false);
    busyRef.current = false;
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      resetState(initialEmail);
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, initialEmail]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (!busyRef.current) onClose?.();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const passwordConditions = [
    newPassword.length >= 8,
    /[A-Z]/.test(newPassword),
    /[a-z]/.test(newPassword),
    /[0-9]/.test(newPassword),
  ];
  const isWithinByteLimit = new TextEncoder().encode(newPassword).length <= 72;
  const isStrongPassword = passwordConditions.every(Boolean) && isWithinByteLimit;
  const currentStepIndex = step === 'done' ? STEPS.length : STEPS.findIndex((item) => item.key === step);

  const handleClose = () => {
    if (busyRef.current) return;
    onClose?.();
  };

  const handleRequestCode = async (event) => {
    event.preventDefault();
    if (busyRef.current) return;
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    busyRef.current = true;
    setIsSubmitting(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await authService.forgotPassword(trimmedEmail);
      setEmail(trimmedEmail);
      setCode('');
      setNotice(
        response?.message
          || 'Nếu tài khoản phù hợp tồn tại, hướng dẫn đặt lại mật khẩu đã được gửi qua email.',
      );
      setStep('code');
    } catch (error) {
      setErrorMessage(getFriendlyError(error, 'Không thể gửi yêu cầu khôi phục mật khẩu. Vui lòng thử lại.'));
    } finally {
      busyRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setIsResending(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await authService.forgotPassword(email.trim());
      setCode('');
      setNotice(response?.message || 'Đã gửi lại mã khôi phục qua email nếu tài khoản phù hợp tồn tại.');
    } catch (error) {
      setErrorMessage(getFriendlyError(error, 'Không thể gửi lại mã khôi phục. Vui lòng thử lại sau.'));
    } finally {
      busyRef.current = false;
      setIsResending(false);
    }
  };

  const handleVerifyCode = async (event) => {
    event.preventDefault();
    if (busyRef.current) return;
    const normalizedCode = code.trim();
    if (!/^\d{6}$/.test(normalizedCode)) {
      setErrorMessage('Mã khôi phục phải gồm đúng 6 chữ số.');
      return;
    }

    busyRef.current = true;
    setIsSubmitting(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await authService.verifyResetCode({ email: email.trim(), code: normalizedCode });
      setNotice(response?.message || 'Xác nhận mã thành công. Hãy đặt mật khẩu mới.');
      setStep('password');
    } catch (error) {
      setErrorMessage(getFriendlyError(error, 'Mã khôi phục không hợp lệ hoặc đã hết hạn.'));
    } finally {
      busyRef.current = false;
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    if (busyRef.current) return;
    if (!isStrongPassword) {
      setErrorMessage('Mật khẩu mới cần tối thiểu 8 ký tự, có chữ hoa, chữ thường và số; tối đa 72 byte khi mã hóa.');
      return;
    }
    if (confirmPassword !== newPassword) {
      setErrorMessage('Mật khẩu xác nhận chưa khớp.');
      return;
    }

    busyRef.current = true;
    setIsSubmitting(true);
    setErrorMessage('');
    setNotice('');
    try {
      const response = await authService.resetPassword({
        email: email.trim(),
        newPassword,
      });
      const successMsg = response?.message || 'Đặt lại mật khẩu thành công.';
      setNotice(successMsg);
      setNewPassword('');
      setConfirmPassword('');
      setStep('done');
      onSuccess?.(successMsg);
    } catch (error) {
      setErrorMessage(getFriendlyError(error, 'Không thể đặt lại mật khẩu. Vui lòng thử lại.'));
    } finally {
      busyRef.current = false;
      setIsSubmitting(false);
    }
  };

  const busy = isSubmitting || isResending;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();
        handleClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) handleClose();
      }}
      aria-labelledby="forgot-password-title"
      aria-modal="true"
      className="m-auto w-[calc(100%-2rem)] max-w-[460px] rounded-[14px] border border-[#dce5ef] bg-white p-0 text-[#0f172a] shadow-xl backdrop:bg-[#0f172a]/50"
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#e2e8f0] px-5 py-4 sm:px-6">
        <div>
          <h2 id="forgot-password-title" className="text-[18px] font-bold text-[#0f172a]">
            Quên mật khẩu
          </h2>
          <p className="mt-0.5 text-[12px] text-[#64748b]">
            {step === 'email' && 'Nhập email đăng ký để nhận mã xác nhận 6 chữ số.'}
            {step === 'code' && 'Nhập mã 6 chữ số đã được gửi tới email của bạn.'}
            {step === 'password' && 'Thiết lập mật khẩu mới cho tài khoản của bạn.'}
            {step === 'done' && 'Tài khoản của bạn đã sẵn sàng sử dụng mật khẩu mới.'}
          </p>
        </div>
        <button
          type="button"
          onClick={handleClose}
          disabled={busy}
          aria-label="Đóng hộp thoại quên mật khẩu"
          className="rounded-lg p-1.5 text-[#64748b] transition hover:bg-slate-100 hover:text-[#0f172a] disabled:opacity-50"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-5">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="px-5 py-5 sm:px-6">
        <ol className="mb-5 flex items-center gap-2 text-[11px] font-semibold" aria-label="Tiến trình khôi phục mật khẩu">
          {STEPS.map((item, index) => {
            const isCompleted = index < currentStepIndex;
            const isActive = index === currentStepIndex;
            return (
              <li key={item.key} className="flex min-w-0 flex-1 items-center gap-1.5">
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] ${
                    isCompleted
                      ? 'bg-[#10b981] text-white'
                      : isActive
                        ? 'bg-[#0284c7] text-white'
                        : 'bg-[#e2e8f0] text-[#64748b]'
                  }`}
                >
                  {isCompleted ? '✓' : index + 1}
                </span>
                <span className={`truncate ${isActive ? 'text-[#0284c7]' : isCompleted ? 'text-[#059669]' : 'text-[#64748b]'}`}>
                  {item.label}
                </span>
              </li>
            );
          })}
        </ol>

        {notice && (
          <p role="status" className="mb-4 rounded-lg bg-[#eff6ff] px-3 py-2.5 text-[12px] leading-relaxed text-[#075985]">
            {notice}
          </p>
        )}

        {errorMessage && (
          <p role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2.5 text-[12px] leading-relaxed text-red-700">
            {errorMessage}
          </p>
        )}

        {step === 'email' && (
          <form onSubmit={handleRequestCode} noValidate className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#334155]">Email tài khoản</span>
              <input
                type="email"
                name="resetEmail"
                autoComplete="email"
                required
                maxLength={100}
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setErrorMessage('');
                }}
                disabled={busy}
                placeholder="name@example.com"
                autoFocus
                className="h-[42px] w-full rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-sm text-[#0f172a] outline-none transition placeholder:text-[#94a3b8] focus:border-2 focus:border-[#0284c7] disabled:bg-slate-50"
              />
            </label>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                disabled={busy}
                className="h-[40px] rounded-[8px] border border-[#cbd5e1] bg-white px-4 text-[13px] font-semibold text-[#475569] transition hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                disabled={busy}
                className="h-[40px] rounded-[8px] bg-[#0284c7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0369a1] disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? 'Đang gửi...' : 'Gửi mã xác nhận'}
              </button>
            </div>
          </form>
        )}

        {step === 'code' && (
          <form onSubmit={handleVerifyCode} noValidate className="space-y-4">
            <p className="text-[12px] text-[#475569]">
              Email nhận mã: <strong className="font-semibold text-[#0f172a]">{email}</strong>
            </p>
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#334155]">Mã khôi phục (6 chữ số)</span>
              <input
                type="text"
                name="resetCode"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                  setErrorMessage('');
                }}
                disabled={busy}
                placeholder="000000"
                autoFocus
                className="h-[44px] w-full rounded-[8px] border border-[#cbd5e1] bg-white px-3 text-center font-mono text-[20px] font-bold tracking-[0.4em] text-[#0f172a] outline-none transition placeholder:text-[#cbd5e1] focus:border-2 focus:border-[#0284c7] disabled:bg-slate-50"
              />
              <span className="mt-1.5 block text-[11px] text-[#64748b]">Mã chỉ sử dụng một lần và hết hạn sau 15 phút.</span>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setErrorMessage('');
                  setNotice('');
                }}
                disabled={busy}
                className="font-semibold text-[#475569] hover:text-[#0f172a] disabled:opacity-50"
              >
                ← Đổi email
              </button>
              <button
                type="button"
                onClick={handleResendCode}
                disabled={busy}
                className="font-semibold text-[#0284c7] hover:text-[#0369a1] disabled:cursor-wait disabled:opacity-50"
              >
                {isResending ? 'Đang gửi lại...' : 'Gửi lại mã'}
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={handleClose}
                disabled={busy}
                className="h-[40px] rounded-[8px] border border-[#cbd5e1] bg-white px-4 text-[13px] font-semibold text-[#475569] transition hover:bg-slate-50 disabled:opacity-50"
              >
                Đóng
              </button>
              <button
                type="submit"
                disabled={busy}
                className="h-[40px] rounded-[8px] bg-[#0284c7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0369a1] disabled:cursor-wait disabled:opacity-70"
              >
                {isSubmitting ? 'Đang xác nhận...' : 'Xác nhận mã'}
              </button>
            </div>
          </form>
        )}

        {step === 'password' && (
          <form onSubmit={handleResetPassword} noValidate className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#334155]">Mật khẩu mới</span>
              <span className="relative block">
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  name="resetNewPassword"
                  autoComplete="new-password"
                  required
                  value={newPassword}
                  onChange={(event) => {
                    setNewPassword(event.target.value);
                    setErrorMessage('');
                  }}
                  disabled={busy}
                  autoFocus
                  className="h-[42px] w-full rounded-[8px] border border-[#cbd5e1] bg-white px-3 pr-10 text-sm text-[#0f172a] outline-none transition focus:border-2 focus:border-[#0284c7] disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((current) => !current)}
                  aria-label={showNewPassword ? 'Ẩn mật khẩu mới' : 'Hiện mật khẩu mới'}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#64748b]"
                >
                  <EyeIcon visible={showNewPassword} />
                </button>
              </span>
              <span className={`mt-1.5 block text-[11px] ${isStrongPassword ? 'text-[#059669]' : 'text-[#64748b]'}`}>
                {isStrongPassword ? 'Đã đáp ứng yêu cầu. ' : ''}Tối thiểu 8 ký tự, gồm chữ hoa, chữ thường và số; tối đa 72 byte khi mã hóa.
              </span>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[12px] font-semibold text-[#334155]">Xác nhận mật khẩu mới</span>
              <span className="relative block">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="resetConfirmPassword"
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(event) => {
                    setConfirmPassword(event.target.value);
                    setErrorMessage('');
                  }}
                  disabled={busy}
                  className="h-[42px] w-full rounded-[8px] border border-[#cbd5e1] bg-white px-3 pr-10 text-sm text-[#0f172a] outline-none transition focus:border-2 focus:border-[#0284c7] disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((current) => !current)}
                  aria-label={showConfirmPassword ? 'Ẩn xác nhận mật khẩu' : 'Hiện xác nhận mật khẩu'}
                  className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-[#64748b]"
                >
                  <EyeIcon visible={showConfirmPassword} />
                </button>
              </span>
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setCode('');
                  setErrorMessage('');
                  setNotice('');
                }}
                disabled={busy}
                className="text-[12px] font-semibold text-[#475569] hover:text-[#0f172a] disabled:opacity-50"
              >
                ← Gửi mã mới
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleClose}
                  disabled={busy}
                  className="h-[40px] rounded-[8px] border border-[#cbd5e1] bg-white px-4 text-[13px] font-semibold text-[#475569] transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="h-[40px] rounded-[8px] bg-[#0284c7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0369a1] disabled:cursor-wait disabled:opacity-70"
                >
                  {isSubmitting ? 'Đang cập nhật...' : 'Đặt lại mật khẩu'}
                </button>
              </div>
            </div>
          </form>
        )}

        {step === 'done' && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-2 py-2 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="size-6">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="m5 13 4 4L19 7" />
                </svg>
              </span>
              <p className="text-[14px] font-semibold text-[#0f172a]">Đặt lại mật khẩu thành công!</p>
              <p className="text-[12px] text-[#64748b]">Bạn có thể đóng hộp thoại và đăng nhập bằng mật khẩu mới.</p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="h-[40px] w-full rounded-[8px] bg-[#0284c7] px-4 text-[13px] font-semibold text-white transition hover:bg-[#0369a1] sm:w-auto"
              >
                Hoàn tất
              </button>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
}
