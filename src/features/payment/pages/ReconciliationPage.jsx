import { useEffect, useState } from 'react';
import AdminShell from '../../../components/layout/AdminShell';
import { useAuth } from '../../../context/AuthContext';
import { formatCurrency } from '../../../utils/formatters';
import paymentService from '../services/paymentService';
import { formatPaymentMethod } from '../utils/paymentFormatters';

export default function ReconciliationPage() {
  const { user, loading: authLoading } = useAuth();
  const isAdmin = user?.vaiTro === 'ADMIN';
  const isStaff = isAdmin || user?.vaiTro === 'NHAN_VIEN';
  const [page, setPage] = useState(0);
  const [refresh, setRefresh] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (!isStaff) return;
    let active = true;
    setLoading(true);
    setError('');
    paymentService.getReconciliationQueue(page)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Không tải được danh sách đối soát.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, [isStaff, page, refresh]);

  const payments = data?.content ?? [];

  async function closeCase(event) {
    event.preventDefault();
    if (!isAdmin || !selected || submitting) return;
    const fields = new FormData(event.currentTarget);
    setSubmitting(true);
    setSubmitError('');
    setNotice('');
    try {
      const result = await paymentService.closeReconciliation(selected.maGiaoDich, {
        ketQua: fields.get('ketQua'),
        maXacNhan: fields.get('maXacNhan').trim(),
        ghiChu: fields.get('ghiChu').trim(),
      });
      setSelected(null);
      setNotice(result?.thongBao || 'Đã đóng ca đối soát.');
      if (payments.length === 1 && page > 0) setPage(page - 1);
      else setRefresh((value) => value + 1);
    } catch (requestError) {
      setSubmitError(requestError.message || 'Không đóng được ca đối soát.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AdminShell activeKey="reconciliation">
      <section className="mx-auto max-w-6xl space-y-4">
        <h1 className="text-xl font-bold text-[#172137]">Đối soát thanh toán</h1>
        {notice && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
        {authLoading ? <p role="status">Đang kiểm tra phiên đăng nhập…</p>
          : !isStaff ? <p role="alert">Cần tài khoản nhân viên hoặc quản trị viên để xem đối soát.</p>
            : loading ? <p role="status">Đang tải giao dịch…</p>
              : error ? <div role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">
                {error}{' '}
                <button type="button" className="font-semibold underline" onClick={() => setRefresh((value) => value + 1)}>
                  Thử lại
                </button>
              </div>
                : payments.length === 0 ? <p className="rounded-lg border border-slate-200 bg-white p-4">Chưa có ca cần đối soát.</p>
                  : <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th scope="col" className="p-3">Đơn và giao dịch</th>
                          <th scope="col" className="p-3">Cổng thanh toán</th>
                          <th scope="col" className="p-3">Số tiền dự kiến</th>
                          <th scope="col" className="p-3">Lý do đối soát</th>
                          {isAdmin && <th scope="col" className="p-3">Xử lý</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {payments.map((payment) => (
                          <tr key={payment.maGiaoDich}>
                            <td className="p-3">
                              <p className="font-semibold">{payment.maDatCho}</p>
                              <p className="break-all text-xs text-slate-600">{payment.maGiaoDich}</p>
                            </td>
                            <td className="p-3">
                              <p>{formatPaymentMethod(payment.phuongThuc)}</p>
                              {payment.maGiaoDichDoiTac && (
                                <p className="break-all text-xs text-slate-600">{payment.maGiaoDichDoiTac}</p>
                              )}
                            </td>
                            <td className="whitespace-nowrap p-3">{formatCurrency(payment.soTien)}</td>
                            <td className="p-3 text-slate-700">{payment.thongBao}</td>
                            {isAdmin && <td className="whitespace-nowrap p-3">
                              <button
                                type="button"
                                className="rounded-lg bg-sky-50 px-3 py-2 font-semibold text-sky-800 hover:bg-sky-100"
                                onClick={() => { setSelected(payment); setSubmitError(''); }}
                              >
                                Xử lý ca
                              </button>
                            </td>}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>}

        {isStaff && !loading && !error && data?.totalPages > 1 && (
          <nav aria-label="Phân trang đối soát" className="flex items-center justify-end gap-3 text-sm">
            <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)} className="rounded border px-3 py-1.5 disabled:opacity-40">Trước</button>
            <span>Trang {page + 1}/{data.totalPages}</span>
            <button type="button" disabled={page + 1 >= data.totalPages} onClick={() => setPage(page + 1)} className="rounded border px-3 py-1.5 disabled:opacity-40">Sau</button>
          </nav>
        )}
      </section>

      {isAdmin && selected && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4">
          <section role="dialog" aria-modal="true" aria-labelledby="reconciliation-title"
            className="w-full max-w-lg rounded-xl bg-white p-5 shadow-xl">
            <h2 id="reconciliation-title" className="text-lg font-bold">Đóng ca đối soát</h2>
            <p className="mt-2 text-sm text-slate-700">Đơn {selected.maDatCho} · {selected.maGiaoDich}</p>
            <p className="mt-2 text-sm text-slate-700">Chỉ ghi nhận kết quả đã xác nhận trên cổng thanh toán.</p>
            <form key={selected.maGiaoDich} onSubmit={closeCase} className="mt-4 space-y-3 text-sm">
              <label className="block font-medium">
                Kết quả từ cổng
                <select name="ketQua" required defaultValue="" className="mt-1 w-full rounded border border-slate-300 p-2">
                  <option value="" disabled>Chọn kết quả đã xác nhận</option>
                  <option value="DA_HOAN_TIEN">Đã hoàn tiền</option>
                  {selected.trangThai === 'CHO_XU_LY' && <option value="KHONG_THU_TIEN">Chưa thu tiền và giao dịch đã kết thúc</option>}
                </select>
              </label>
              <label className="block font-medium">
                Mã xác nhận trên cổng
                <input name="maXacNhan" required maxLength={100} className="mt-1 w-full rounded border border-slate-300 p-2" />
              </label>
              <label className="block font-medium">
                Ghi chú
                <textarea name="ghiChu" maxLength={250} rows={2} className="mt-1 w-full rounded border border-slate-300 p-2" />
              </label>
              {submitError && <p role="alert" className="text-red-700">{submitError}</p>}
              <div className="flex justify-end gap-2">
                <button type="button" disabled={submitting} onClick={() => setSelected(null)} className="rounded-lg border border-slate-300 px-4 py-2">
                  Quay lại
                </button>
                <button type="submit" disabled={submitting} className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white disabled:opacity-50">
                  {submitting ? 'Đang ghi nhận…' : 'Ghi nhận và đóng ca'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </AdminShell>
  );
}
