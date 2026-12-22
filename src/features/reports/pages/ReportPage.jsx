import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import reportService from '../../../services/reportService';
import { useAuth } from '../../../context/AuthContext';
import AdminShell from '../../../components/layout/AdminShell';
import {
  buildReportCSV,
  downloadCSV,
  formatPeriodDisplay,
  getPresetDateRange,
  getReportDisplayVisibility,
  REPORT_TITLES,
  validateReportFilter,
} from '../utils/reportHelpers';
import { loadReportBundle } from '../utils/reportRequests';
import ReportFilterForm from '../components/ReportFilterForm';
import ReportSummaryCards from '../components/ReportSummaryCards';
import ReportTableView from '../components/ReportTableView';
import ReportChartView from '../components/ReportChartView';
import EmptyState from '../../../components/common/EmptyState';
import Loading from '../../../components/common/Loading';

const LOGIN_LINK = '/dang-nhap?next=%2Fquan-ly%2Fbao-cao';

/** Màn hình 6.5.4.1/6.5.4.2 chỉ hiển thị kết quả gắn với điều kiện đã gửi. */
export default function ReportPage() {
  const { user, loading: authLoading, checkAuth } = useAuth();
  const canManage = !authLoading && ['ADMIN', 'NHAN_VIEN'].includes(user?.vaiTro);
  const initialFilter = useRef({
    ...getPresetDateRange('thisWeek'),
    reportType: 'THEO_NHAN_VIEN',
    groupBy: 'DAY',
    displayMode: 'BOTH',
    comparePrevious: true,
  });
  const [filter, setFilter] = useState(initialFilter.current);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [lastRequest, setLastRequest] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const activeRequest = useRef(null);
  const filterSection = useRef(null);

  const load = useCallback(async (draft) => {
    if (!canManage) return;
    const validation = validateReportFilter(draft);
    setErrors(validation.errors);
    if (!validation.isValid) return;
    activeRequest.current?.abort();
    const controller = new AbortController();
    activeRequest.current = controller;
    const applied = { ...draft };
    setLastRequest(applied);
    setLoading(true);
    setError(null);
    setExportError('');
    setResult(null);
    try {
      const bundle = await loadReportBundle(applied, reportService.generateReport, controller.signal);
      if (!controller.signal.aborted) setResult(bundle);
    } catch (requestError) {
      if (controller.signal.aborted) return;
      setResult(null);
      setError(requestError);
      if (requestError.status === 401) await checkAuth();
      const fieldErrors = {};
      for (const detail of requestError.details || []) {
        if (['startDate', 'endDate', 'reportType', 'groupBy'].includes(detail.field)) {
          fieldErrors[detail.field] = detail.message;
        }
      }
      setErrors(fieldErrors);
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [canManage, checkAuth]);

  useEffect(() => {
    if (canManage) load(initialFilter.current);
    else {
      setResult(null);
      setError(null);
    }
    return () => activeRequest.current?.abort();
  }, [canManage, user?.id, load]);

  function change(updates) {
    setFilter((previous) => ({ ...previous, ...updates }));
    setErrors((previous) => {
      const next = { ...previous };
      for (const key of Object.keys(updates)) delete next[key];
      return next;
    });
  }

  async function exportExcel() {
    if (!result || exporting || result.report.items.length === 0) return;
    setExportError('');
    setExporting(true);
    try {
      const applied = result.applied;
      const currentFilter = {
        startDate: applied.startDate,
        endDate: applied.endDate,
        reportType: applied.reportType,
        groupBy: applied.groupBy,
        trangThaiDatCho: 'DA_THANH_TOAN',
      };
      const comparisonFilter =
        applied.comparePrevious && result.period?.startDate && result.period?.endDate
          ? {
              startDate: result.period.startDate,
              endDate: result.period.endDate,
              reportType: applied.reportType,
              groupBy: applied.groupBy,
              trangThaiDatCho: 'DA_THANH_TOAN',
            }
          : null;
      await reportService.exportExcel({
        current: currentFilter,
        comparison: comparisonFilter,
      });
    } catch (requestError) {
      if (requestError?.status === 401) {
        await checkAuth();
        setExportError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại để xuất Excel.');
      } else if (requestError?.status === 403) {
        setExportError('Tài khoản không có quyền xuất báo cáo Excel.');
      } else if (requestError?.status === 0) {
        setExportError('Không thể kết nối đến hệ thống khi xuất file Excel. Vui lòng thử lại.');
      } else {
        setExportError(requestError?.message || 'Không thể xuất file Excel (.xlsx). Vui lòng thử lại.');
      }
    } finally {
      setExporting(false);
    }
  }

  function exportCSV() {
    if (!result || exporting || result.report.items.length === 0) return;
    setExportError('');
    try {
      const report = result.report;
      downloadCSV(
        buildReportCSV(report),
        `bao-cao-${report.reportType.toLowerCase()}-${report.startDate}-${report.endDate}.csv`
      );
    } catch {
      setExportError('Không thể xuất được file CSV. Vui lòng thử lại.');
    }
  }

  // SRS 6.5.4.2: quay lại màn hình tạo báo cáo với dữ liệu đã nhập trước đó.
  function backToFilter() {
    filterSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    filterSection.current?.querySelector('select, input')?.focus({ preventScroll: true });
  }

  const errorText =
    error?.status === 401
      ? 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
      : error?.status === 403
        ? 'Tài khoản không có quyền xem báo cáo này.'
        : error?.code === 'DATABASE_ERROR'
          ? 'Kết nối CSDL không thành công. Vui lòng thử lại sau.'
          : error?.status === 0
            ? 'Không thể kết nối đến hệ thống. Vui lòng thử lại.'
            : error?.message;

  const visibility = result ? getReportDisplayVisibility(result.applied.displayMode) : null;

  return (
    <AdminShell user={user} activeKey="reports">
      {authLoading ? (
        <Loading message="Đang kiểm tra quyền truy cập…" />
      ) : !canManage ? (
        <div className="rounded-2xl border border-[#dbe4ee] bg-white p-8 text-center shadow-xs">
          <h1 className="text-xl font-bold text-[#0f172a]">Thống kê báo cáo</h1>
          <p className="mt-3 text-[#667895]">Chức năng dành cho nhân viên và quản trị viên.</p>
          <Link to={LOGIN_LINK} className="mt-4 inline-block font-semibold text-[#0284c7] underline">
            Đăng nhập bằng tài khoản được cấp quyền
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div>
            <p className="mb-2 text-xs text-[#667895]">
              {user.vaiTro === 'ADMIN' ? 'Quản trị' : 'Nhân viên'} / Thống kê báo cáo
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-[#0f172a]">
              Thống kê báo cáo doanh thu
            </h1>
            <p className="mt-1.5 text-sm text-[#667895]">
              Chọn khoảng thời gian và loại thống kê để tạo báo cáo từ giao dịch đã thanh toán.
            </p>
          </div>

          <div ref={filterSection} className="scroll-mt-20 print:hidden">
            <ReportFilterForm
              filter={filter}
              onChange={change}
              onSubmit={() => load(filter)}
              loading={loading}
              errors={errors}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-[#fef2f2] p-4 text-sm text-[#b91c1c]"
            >
              <p>{errorText || 'Không thể tạo báo cáo. Vui lòng thử lại.'}</p>
              {error.status === 401 ? (
                <Link to={LOGIN_LINK} className="mt-2 inline-block font-semibold underline">
                  Đăng nhập lại
                </Link>
              ) : (
                error.status !== 403 && (
                  <button
                    type="button"
                    onClick={() => load(lastRequest || filter)}
                    className="mt-2 font-semibold underline cursor-pointer"
                  >
                    Thử lại
                  </button>
                )
              )}
            </div>
          )}

          {loading && (
            <div
              role="status"
              className="rounded-2xl border border-[#dbe4ee] bg-white p-10 shadow-xs"
            >
              <Loading message="Đang tạo báo cáo…" />
            </div>
          )}

          {!loading && result && (
            <section aria-label="Kết quả báo cáo" className="flex flex-col gap-6">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <h2 className="text-xl font-bold text-[#0f172a]">
                    {REPORT_TITLES[result.report.reportType]}
                  </h2>
                  <p className="mt-1 text-sm text-[#64748b]">
                    Kỳ <strong className="text-[#172137]">{formatPeriodDisplay(result.report.startDate)}</strong>{' '}
                    đến <strong className="text-[#172137]">{formatPeriodDisplay(result.report.endDate)}</strong>
                    {result.applied.comparePrevious && (
                      <>
                        {' '}• Đối chiếu{' '}
                        <strong className="text-[#172137]">{formatPeriodDisplay(result.period.startDate)}</strong>{' '}
                        đến <strong className="text-[#172137]">{formatPeriodDisplay(result.period.endDate)}</strong>
                      </>
                    )}{' '}
                    • Đơn vị tiền: {result.report.tienTe}
                  </p>
                </div>
              </div>

              {(result.previousFailed || result.previousTrendFailed || result.chartsFailed) && (
                <div
                  role="status"
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                >
                  {result.previousFailed || result.previousTrendFailed
                    ? 'Chưa tải được đầy đủ kỳ trước. Các mục đối chiếu thiếu dữ liệu được để trống. '
                    : ''}
                  {result.chartsFailed
                    ? 'Một số biểu đồ chưa tải được. Số liệu báo cáo chính vẫn được hiển thị. '
                    : ''}
                  <button
                    type="button"
                    onClick={() => load(result.applied)}
                    className="font-semibold underline cursor-pointer"
                  >
                    Tải lại
                  </button>
                </div>
              )}

              <ReportSummaryCards
                summary={result.report.summary}
                previousSummary={result.previous?.summary}
                compareEnabled={result.applied.comparePrevious}
                currency={result.report.tienTe}
              />

              {result.report.items.length === 0 ? (
                <EmptyState
                  title="Không có kết quả báo cáo theo các tiêu chí đã chọn"
                  description="Thử khoảng thời gian khác hoặc loại báo cáo khác để xem số liệu."
                  actionLabel="Quay lại tạo báo cáo"
                  onAction={backToFilter}
                />
              ) : (
                <>
                  {visibility.showCharts && (
                    <ReportChartView
                      selectedReport={result.report}
                      trendReport={result.trend}
                      previousTrend={result.previousTrend}
                      airlineReport={result.airlines}
                      previousAirlineReport={
                        result.report.reportType === 'THEO_HANG' ? result.previous : null
                      }
                      compareEnabled={result.applied.comparePrevious}
                    />
                  )}
                  {visibility.showTable && (
                    <ReportTableView
                      report={result.report}
                      previousReport={result.previous}
                      compareEnabled={result.applied.comparePrevious}
                    />
                  )}
                </>
              )}

              {exportError && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-200 bg-[#fef2f2] p-3 text-sm text-[#b91c1c] print:hidden"
                >
                  {exportError}
                </p>
              )}

              <div className="flex flex-wrap justify-between gap-3 border-t border-[#dbe4ee] pt-4 print:hidden">
                <button
                  type="button"
                  onClick={backToFilter}
                  className="rounded-lg border border-[#c9d7e7] bg-white px-4 py-2 text-sm font-semibold text-[#3d4c63] transition hover:bg-[#f5f8fc] cursor-pointer"
                >
                  Quay lại tạo báo cáo
                </button>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg border border-[#c9d7e7] bg-white px-4 py-2 text-sm font-semibold text-[#3d4c63] transition hover:bg-[#f5f8fc] cursor-pointer"
                  >
                    In báo cáo
                  </button>
                  <button
                    type="button"
                    onClick={exportCSV}
                    disabled={exporting || result.report.items.length === 0}
                    title="Tải file CSV mở được bằng Excel"
                    className="rounded-lg border border-[#c9d7e7] bg-white px-4 py-2 text-sm font-semibold text-[#3d4c63] transition hover:bg-[#f5f8fc] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    Xuất CSV
                  </button>
                  <button
                    type="button"
                    onClick={exportExcel}
                    disabled={exporting || result.report.items.length === 0}
                    title="Tải báo cáo Excel (.xlsx) từ hệ thống"
                    className="rounded-lg bg-[#0284c7] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0369a1] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                  >
                    {exporting ? 'Đang xuất Excel…' : 'Xuất Excel (.xlsx)'}
                  </button>
                </div>
              </div>
            </section>
          )}
        </div>
      )}
    </AdminShell>
  );
}
