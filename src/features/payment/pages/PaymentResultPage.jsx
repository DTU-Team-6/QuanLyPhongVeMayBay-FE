import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Loading from '../../../components/common/Loading';
import simulationQr from '../../../assets/vnpay-demo-qr.png';
import paymentService from '../services/paymentService';
import { formatCurrency } from '../../../utils/formatters';
import { formatPaymentMethod } from '../utils/paymentFormatters';

/**
 * Trang tiếp nhận và xác thực kết quả thanh toán từ cổng VNPay / PayPal qua Backend
 * Routes: /dat-ve/thanh-toan/ket-qua và /thanh-toan/that-bai
 */
export default function PaymentResultPage({ isCancelled = false }) {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(!isCancelled);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [refreshCount, setRefreshCount] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const initialRequest = useRef(null);
  const query = searchParams.toString();
  const isVnPaySimulation = searchParams.get('vnp_TxnRef')?.startsWith('VNPSIM')
    && searchParams.has('vnp_SimToken');

  useEffect(() => {
    if (isCancelled) return;

    const params = new URLSearchParams(query);
    const method = params.get('phuongThuc');
    const isVnPay = Boolean(params.get('vnp_TxnRef')) || method === 'VNPAY';
    const token = params.get('token') || params.get('orderId');
    params.delete('phuongThuc');
    let active = true;
    let pollTimer;

    const requestResult = async () => {
      if (isVnPay) return paymentService.verifyVnPayCallback(params.toString());
      if (token) return paymentService.capturePayPalOrder(token);
      throw new Error('Không tìm thấy thông tin giao dịch để xác nhận.');
    };

    const verify = async (request, pollsLeft) => {
      try {
        const response = await request;
        if (!active) return;
        if (!response?.trangThai) throw new Error('Máy chủ chưa trả về trạng thái giao dịch.');
        setError(null);
        setResult(response);
        if (!isVnPaySimulation && response.trangThai === 'CHO_XU_LY' && !response.canDoiSoat && pollsLeft > 0) {
          pollTimer = window.setTimeout(() => verify(requestResult(), pollsLeft - 1), 2000);
        }
      } catch (err) {
        if (active) setError(err.message || 'Không thể xác nhận giao dịch với máy chủ.');
      } finally {
        if (active) setLoading(false);
      }
    };

    setLoading(true);
    setError(null);
    setResult(null);
    const key = JSON.stringify([query, refreshCount]);
    if (initialRequest.current?.key !== key) {
      initialRequest.current = { key, promise: requestResult() };
    }
    verify(initialRequest.current.promise, 4);

    return () => {
      active = false;
      window.clearTimeout(pollTimer);
    };
  }, [isCancelled, isVnPaySimulation, query, refreshCount]);

  const needsReview = result?.canDoiSoat === true;
  const isSuccess = !isCancelled && result?.trangThai === 'THANH_CONG' && !needsReview;
  const isPending = result?.trangThai === 'CHO_XU_LY';
  const isRefunded = result?.trangThai === 'DA_HOAN_TIEN';
  const awaitingSimulationConfirmation = isVnPaySimulation && isPending && !needsReview;
  const statusMessage = error || (awaitingSimulationConfirmation
    ? 'Kiểm tra mã đặt chỗ và số tiền trước khi xác nhận.'
    : isVnPaySimulation && isSuccess ? '' : result?.thongBao);

  const handleConfirmSimulation = async () => {
    if (confirming || !awaitingSimulationConfirmation) return;
    setConfirming(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        vnp_TxnRef: searchParams.get('vnp_TxnRef'),
        vnp_SimToken: searchParams.get('vnp_SimToken'),
      });
      const response = await paymentService.confirmVnPaySimulation(params.toString());
      if (!response?.trangThai) throw new Error('Máy chủ chưa trả về trạng thái giao dịch.');
      setResult(response);
    } catch (err) {
      setError(err.message || 'Không thể xác nhận thanh toán mô phỏng.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="w-full bg-[#f8fafc] min-h-[calc(100vh-72px)] py-12 px-4">
      <div className="max-w-lg mx-auto bg-white border border-[#e2e8f0] rounded-[16px] p-6 shadow-sm">
        {loading ? (
          <Loading message="Đang xác thực kết quả thanh toán với máy chủ..." />
        ) : isCancelled ? (
          <div className="text-center py-4">
            <div className="size-14 mx-auto rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-2xl font-bold mb-4">
              !
            </div>
            <h1 className="text-[20px] font-bold text-[#0f172a]">Giao dịch đã bị hủy</h1>
            <p className="text-[13px] text-[#64748b] mt-2">
              Bạn đã hủy thanh toán. Đơn đặt chỗ vẫn giữ trạng thái chờ thanh toán nếu còn trong thời hạn.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/tai-khoan/thanh-toan"
                className="px-5 py-2 bg-[#0284c7] text-white text-[13px] font-semibold rounded-[8px] hover:bg-[#0369a1]"
              >
                Thanh toán lại
              </Link>
              <Link
                to="/tai-khoan/lich-su-giao-dich"
                className="px-5 py-2 border border-[#cbd5e1] text-[#334155] text-[13px] font-semibold rounded-[8px] hover:bg-[#f8fafc]"
              >
                Lịch sử giao dịch
              </Link>
            </div>
          </div>
        ) : error && !isPending ? (
          <div className="text-center py-4">
            <div className="size-14 mx-auto rounded-full bg-red-100 text-red-600 flex items-center justify-center text-2xl font-bold mb-4">
              ✕
            </div>
            <h1 className="text-[20px] font-bold text-[#0f172a]">Chưa thể kiểm tra giao dịch</h1>
            <p className="text-[13px] text-red-600 mt-2">{error}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/tai-khoan/lich-su-giao-dich"
                className="px-5 py-2 bg-[#0284c7] text-white text-[13px] font-semibold rounded-[8px] hover:bg-[#0369a1]"
              >
                Xem lịch sử giao dịch
              </Link>
              <Link
                to="/"
                className="px-5 py-2 border border-[#cbd5e1] text-[#334155] text-[13px] font-semibold rounded-[8px] hover:bg-[#f8fafc]"
              >
                Trang chủ
              </Link>
            </div>
          </div>
        ) : (
          <div className="py-2">
            <div className="text-center mb-6">
              <div
                className={`size-14 mx-auto rounded-full flex items-center justify-center text-2xl font-bold mb-3 ${
                  isSuccess ? 'bg-green-100 text-green-600'
                    : isRefunded ? 'bg-sky-100 text-sky-700'
                      : isPending || needsReview ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-600'
                }`}
              >
                {isSuccess || isRefunded ? '✓' : isPending || needsReview ? '…' : '✕'}
              </div>
              <h1 className="text-[20px] font-bold text-[#0f172a]">
                {isSuccess ? 'Thanh toán thành công'
                  : needsReview ? 'Giao dịch đang được đối soát'
                    : isRefunded ? 'Đã ghi nhận hoàn tiền'
                      : awaitingSimulationConfirmation ? 'Thanh toán qua VNPay'
                        : isPending ? `Đang chờ ${result.phuongThuc === 'PAYPAL' ? 'PayPal' : 'VNPay'} xác nhận`
                        : 'Thanh toán không thành công'}
              </h1>
              {statusMessage && (
                <p role="status" className="text-[13px] text-[#64748b] mt-1">
                  {statusMessage}
                </p>
              )}
              {awaitingSimulationConfirmation && (
                <img src={simulationQr} alt="Mã QR VNPay mô phỏng" width="168" height="168" className="mx-auto mt-4 rounded-lg border border-[#e2e8f0]" />
              )}
            </div>

            <div className="bg-[#f8fafc] border border-[#e2e8f0] rounded-[10px] p-4 flex flex-col gap-2.5 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#64748b]">Mã đặt chỗ</span>
                <span className="font-bold text-[#0f172a]">{result?.maDatCho || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Mã giao dịch</span>
                <span className="font-mono font-semibold text-[#334155]">{result?.maGiaoDich || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">Phương thức</span>
                <span className="font-semibold text-[#334155]">
                  {formatPaymentMethod(result?.phuongThuc)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748b]">{needsReview ? 'Số tiền dự kiến' : 'Số tiền'}</span>
                <span className="font-bold text-[#f97316]">{formatCurrency(result?.soTien)}</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {awaitingSimulationConfirmation && (
                <button
                  type="button"
                  disabled={confirming}
                  onClick={handleConfirmSimulation}
                  className="px-5 py-2.5 bg-[#0284c7] text-white text-[13px] font-semibold rounded-[8px] hover:bg-[#0369a1] disabled:opacity-50"
                >
                  {confirming ? 'Đang xác nhận…' : 'Xác nhận thanh toán'}
                </button>
              )}
              <Link
                to="/tai-khoan/lich-su-giao-dich"
                className={`px-5 py-2.5 text-[13px] font-semibold rounded-[8px] ${awaitingSimulationConfirmation
                  ? 'border border-[#cbd5e1] text-[#334155] hover:bg-[#f8fafc]'
                  : 'bg-[#0284c7] text-white hover:bg-[#0369a1]'}`}
              >
                Xem lịch sử giao dịch
              </Link>
              {isPending && !awaitingSimulationConfirmation && (
                <button
                  type="button"
                  onClick={() => setRefreshCount((count) => count + 1)}
                  className="px-5 py-2.5 border border-[#0284c7] text-[#0284c7] text-[13px] font-semibold rounded-[8px] hover:bg-[#f0f9ff]"
                >
                  Kiểm tra lại
                </button>
              )}
              {!isSuccess && !isPending && !needsReview && !isRefunded && (
                <Link
                  to="/tai-khoan/thanh-toan"
                  className="px-5 py-2.5 border border-[#0284c7] text-[#0284c7] text-[13px] font-semibold rounded-[8px] hover:bg-[#f0f9ff]"
                >
                  Thử thanh toán lại
                </Link>
              )}
              <Link
                to="/"
                className="px-5 py-2.5 border border-[#cbd5e1] text-[#334155] text-[13px] font-semibold rounded-[8px] hover:bg-[#f8fafc]"
              >
                Về trang chủ
              </Link>
            </div>
            {isVnPaySimulation && (
              <p className="mt-4 text-center text-xs text-[#64748b]">Môi trường thử nghiệm · Không phát sinh giao dịch tiền thật</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
