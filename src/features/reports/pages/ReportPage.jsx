import { useState, useEffect, useCallback, useRef } from 'react';
import reportService from '../../../services/reportService';
import { useAuth } from '../../../context/AuthContext';
import AdminShell from '../../../components/layout/AdminShell';
import {
  getPresetDateRange,
  validateReportFilter,
} from '../utils/reportHelpers';
import ReportFilterForm from '../components/ReportFilterForm';
import ReportSummaryCards from '../components/ReportSummaryCards';
import ReportTableView from '../components/ReportTableView';
import ReportChartView from '../components/ReportChartView';
import EmptyState from '../../../components/common/EmptyState';
import Loading from '../../../components/common/Loading';

const toReportRequest = (filter, startDate = filter.startDate, endDate = filter.endDate) => ({
  startDate,
  endDate,
  reportType: filter.reportType,
  groupBy: filter.groupBy || 'DAY',
  trangThaiDatCho: 'DA_THANH_TOAN',
});

/**
 * Màn hình Tạo báo cáo (SRS 6.5.4.1) và Kết quả thống kê (SRS 6.5.4.2)
 * Thiết kế chuẩn theo Figma node 186:3277 (Staff Bảng) và 186:5696 (Admin Biểu đồ)
 */
export default function ReportPage({ inAdminShell = false }) {
  const { user } = useAuth();

  // Khởi tạo bộ lọc mặc định: Tuần này
  const initialRange = getPresetDateRange('thisWeek');
  const [filter, setFilter] = useState({
    startDate: initialRange.startDate,
    endDate: initialRange.endDate,
    reportType: 'THEO_NHAN_VIEN',
    groupBy: 'DAY',
    displayMode: 'TABLE',
    comparePrevious: false,
    comparisonStart: '',
    comparisonEnd: '',
  });

  const [filterErrors, setFilterErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Dữ liệu báo cáo kỳ hiện tại và kỳ đối chiếu trước đó
  const [reportData, setReportData] = useState(null);
  const [previousReportData, setPreviousReportData] = useState(null);
  const [appliedFilter, setAppliedFilter] = useState(null);
  const [comparisonError, setComparisonError] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const requestVersion = useRef(0);
  const reportDialog = useRef(null);

  // Tính khoảng thời gian đối chiếu của kỳ trước
  const displayedFilter = appliedFilter ?? filter;
  const prevPeriod = { startDate: displayedFilter.comparisonStart, endDate: displayedFilter.comparisonEnd };

  const fetchReports = useCallback(async (currentFilter) => {
    const validation = validateReportFilter(currentFilter);
    if (!validation.isValid) {
      setFilterErrors(validation.errors);
      return;
    }
    setFilterErrors({});
    const dialog = reportDialog.current;
    if (dialog && !dialog.open) dialog.showModal();
    const requestId = ++requestVersion.current;
    setLoading(true);
    setErrorMessage(null);
    setComparisonError(false);
    setExportError('');
    setAppliedFilter(currentFilter);
    setReportData(null);
    setPreviousReportData(null);

    try {
      // 1. Gọi API cho kỳ hiện tại
      const currentRes = await reportService.createReport(toReportRequest(currentFilter));

      if (requestId !== requestVersion.current) return;
      setReportData(currentRes);

      // 2. Nếu bật so sánh với kỳ đối chiếu, gọi thêm dữ liệu đối chiếu
      if (currentFilter.comparePrevious) {
        try {
          const prevRes = await reportService.createReport(toReportRequest(
            currentFilter, currentFilter.comparisonStart, currentFilter.comparisonEnd
          ));
          if (requestId === requestVersion.current) setPreviousReportData(prevRes);
        } catch {
          if (requestId === requestVersion.current) setComparisonError(true);
        }
      }
    } catch (err) {
      if (requestId !== requestVersion.current) return;
      setErrorMessage(
        err.message || 'Không thể tạo báo cáo. Vui lòng kiểm tra kết nối máy chủ backend.'
      );
    } finally {
      if (requestId === requestVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => () => { requestVersion.current += 1; }, []);

  const handleFilterChange = (updates) => {
    setFilter((prev) => ({ ...prev, ...updates }));
    // Xóa lỗi của trường vừa thay đổi
    if (Object.keys(updates).some((key) => filterErrors[key])) {
      setFilterErrors((prev) => {
        const next = { ...prev };
        Object.keys(updates).forEach((k) => delete next[k]);
        return next;
      });
    }
  };

  const handleFilterSubmit = () => {
    fetchReports(filter);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = async () => {
    if (!reportData || exporting) return;
    setExporting(true);
    setExportError('');
    try {
      const current = toReportRequest(displayedFilter);
      const comparison = displayedFilter.comparePrevious
        ? toReportRequest(displayedFilter, prevPeriod.startDate, prevPeriod.endDate) : null;
      const { blob } = await reportService.exportExcel(current, comparison);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `bao-cao-${current.startDate}-${current.endDate}.xlsx`;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setExportError(error.message || 'Không thể xuất báo cáo Excel.');
    } finally {
      setExporting(false);
    }
  };

  const reportTypeTitles = {
    THEO_NHAN_VIEN: 'Top nhân viên bán hàng',
    THEO_HANG: 'Doanh thu theo hãng hàng không',
    THEO_THOI_GIAN: 'Doanh thu phòng vé theo thời gian',
  };

  const currentTitle = reportTypeTitles[displayedFilter.reportType] || 'Thống kê báo cáo';
  const canCompare = displayedFilter.comparePrevious && Boolean(previousReportData);
  const compareDetails = canCompare && displayedFilter.reportType !== 'THEO_THOI_GIAN'
    && displayedFilter.displayMode !== 'PIE';
  const separatePeriods = canCompare && !compareDetails;
  const showTable = displayedFilter.displayMode === 'TABLE' || displayedFilter.displayMode === 'BOTH';
  const showChart = displayedFilter.displayMode !== 'TABLE';

  const content = (
    <div className={inAdminShell ? 'flex flex-col gap-8' : 'bg-[#f8fafc] min-h-screen py-8 px-4 sm:px-6 lg:px-8'}>
      <div className={inAdminShell ? 'flex flex-col gap-8' : 'max-w-[1400px] mx-auto flex flex-col gap-8'}>
        {/* Đường dẫn & Thông tin hệ thống */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between text-[#64748b] text-[12px] gap-2 border-b border-[#e2e8f0] pb-3">
          <div className="flex items-center gap-2">
            <span className="hover:text-[#0284c7] cursor-pointer">
              {user?.vaiTro === 'ADMIN' ? 'Quản trị' : 'Nhân viên'}
            </span>
            <span>/</span>
            <span className="font-semibold text-[#0f172a]">Thống kê báo cáo</span>
          </div>
        </div>

        {/* Tiêu đề trang & Mốc thời gian đối chiếu */}
        <div className="flex flex-col gap-1">
          <h1 className="text-[#0f172a] text-[24px] sm:text-[28px] font-bold tracking-tight">
            {user?.vaiTro === 'ADMIN' ? 'Thống kê báo cáo doanh thu' : 'Thống kê báo cáo'}
          </h1>
        </div>

        {/* Form lọc báo cáo */}
        <div className="print:hidden">
          <ReportFilterForm
            filter={filter}
            onChange={handleFilterChange}
            onSubmit={handleFilterSubmit}
            loading={loading}
            errors={filterErrors}
          />
        </div>

        <dialog ref={reportDialog} aria-labelledby="report-result-title"
          className="report-result-dialog m-auto max-h-[90vh] w-[min(1100px,calc(100%-2rem))] overflow-auto rounded-xl bg-white p-5 shadow-xl backdrop:bg-slate-900/50 sm:p-7">
          <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
            <div>
              <h2 id="report-result-title" className="text-xl font-bold">{currentTitle}</h2>
              <p className="mt-1 text-sm text-slate-600">
                {displayedFilter.startDate} đến {displayedFilter.endDate}
                {displayedFilter.comparePrevious && ` · Đối chiếu ${prevPeriod.startDate} đến ${prevPeriod.endDate}`}
                {' · Đơn vị VNĐ'}
              </p>
            </div>
            <form method="dialog" className="print:hidden">
              <button className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm">Đóng</button>
            </form>
          </div>
          <div className="mt-5 space-y-5">
            {/* Thông báo lỗi nếu có */}
            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-[8px] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <svg className="size-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-[13px]">{errorMessage}</span>
                </div>
                <button
                  type="button"
                  onClick={() => fetchReports(displayedFilter)}
                  className="text-[13px] font-semibold underline hover:text-red-900 cursor-pointer"
                >
                  Thử lại
                </button>
              </div>
            )}

            {comparisonError && (
              <p role="status" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Chưa tải được số liệu kỳ đối chiếu.
              </p>
            )}

            {/* Trạng thái tải dữ liệu */}
            {loading && (
              <div className="bg-white border border-[#e2e8f0] rounded-[12px] p-12 shadow-xs">
                <Loading message="Đang truy vấn số liệu thống kê từ hệ thống..." />
              </div>
            )}

            {/* Dữ liệu trống */}
            {!loading && !errorMessage && !reportData?.items?.length && !previousReportData?.items?.length && (
              <EmptyState
                title="Không có dữ liệu báo cáo trong khoảng thời gian đã chọn"
                description="Hãy thử mở rộng khoảng ngày hoặc chọn tiêu chí lọc khác để xem số liệu thống kê."
                actionLabel="Quay lại bộ lọc"
                onAction={() => reportDialog.current?.close()}
              />
            )}

            {/* Kết quả báo cáo */}
            {!loading && !errorMessage && reportData && (reportData.items.length > 0 || previousReportData?.items?.length > 0) && (
              <div className="flex flex-col gap-8">
                {/* 3 Thẻ chỉ số KPI */}
                <ReportSummaryCards
                  summary={reportData.summary}
                  previousSummary={previousReportData?.summary}
                  compareEnabled={canCompare}
                />

                {/* Chế độ xem Biểu đồ */}
                {showChart && reportData.items.length > 0 && (
                  <ReportChartView
                    report={reportData}
                    previousReport={previousReportData}
                    compareEnabled={compareDetails}
                    mode={displayedFilter.displayMode}
                  />
                )}

                {/* Chế độ xem Bảng */}
                {showTable && (
                  <ReportTableView
                    title={currentTitle}
                    subtitle={displayedFilter.reportType === 'THEO_THOI_GIAN' ? 'Sắp xếp theo thời gian' : 'Sắp xếp theo doanh thu giảm dần'}
                    items={reportData.items}
                    previousItems={previousReportData?.items}
                    compareEnabled={compareDetails}
                  />
                )}

                {separatePeriods && (
                  <section className="space-y-4" aria-label="Kết quả kỳ đối chiếu">
                    <h3 className="font-semibold">Kỳ đối chiếu {prevPeriod.startDate} đến {prevPeriod.endDate}</h3>
                    {showChart && previousReportData.items.length > 0 && (
                      <ReportChartView report={previousReportData} compareEnabled={false} mode={displayedFilter.displayMode} />
                    )}
                    {showTable && <ReportTableView title="Kỳ đối chiếu" items={previousReportData.items} compareEnabled={false} />}
                  </section>
                )}
                {exportError && <p role="alert" className="text-sm text-red-700 print:hidden">{exportError}</p>}
                {/* Thanh thao tác: Quay lại, In, Xuất Excel */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#e2e8f0] print:hidden">
                  <button
                    type="button"
                    onClick={() => reportDialog.current?.close()}
                    className="h-[40px] px-4 rounded-[8px] border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#334155] text-[14px] font-semibold flex items-center gap-2 transition cursor-pointer"
                  >
                    <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                    <span>Quay lại bộ lọc</span>
                  </button>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handlePrint}
                      className="h-[40px] px-4 rounded-[8px] border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#334155] text-[14px] font-semibold flex items-center gap-2 transition cursor-pointer"
                    >
                      <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                      </svg>
                      <span>In báo cáo</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleExportExcel}
                      disabled={exporting}
                      className="h-[40px] px-4 rounded-[8px] bg-[#0284c7] hover:bg-[#0369a1] text-white text-[14px] font-semibold flex items-center gap-2 transition cursor-pointer shadow-xs"
                    >
                      <svg className="size-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      <span>{exporting ? 'Đang xuất…' : 'Xuất Excel'}</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </dialog>
      </div>
    </div>
  );

  if (inAdminShell) {
    return (
      <AdminShell user={user} activeKey="reports">
        {content}
      </AdminShell>
    );
  }

  return content;
}
