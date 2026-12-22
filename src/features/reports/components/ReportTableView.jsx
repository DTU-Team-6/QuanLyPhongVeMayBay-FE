import { formatCurrency } from '../../../utils/formatters';
import {
  calculateGrowth,
  formatGrowth,
  formatPeriodDisplay,
  orderedReportItems,
  previousRevenue,
  REPORT_TITLES,
} from '../utils/reportHelpers';

function GrowthPill({ growth, title }) {
  if (growth.percent == null) {
    return (
      <span
        className="inline-flex items-center rounded-full bg-[#f1f5f9] px-2.5 py-0.5 text-xs font-semibold text-[#64748b] ring-1 ring-[#e2e8f0]"
        title={title}
      >
        {formatGrowth(growth)}
      </span>
    );
  }
  const positive = growth.isPositive !== false;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${
        positive
          ? 'bg-[#ecfdf5] text-[#047857] ring-emerald-200/70'
          : 'bg-[#fef2f2] text-[#b91c1c] ring-rose-200/70'
      }`}
      title={title}
    >
      <span aria-hidden="true">{positive ? '↑' : '↓'}</span>
      {formatGrowth(growth)}
    </span>
  );
}

/**
 * Bảng số liệu chi tiết báo cáo doanh thu, đồng bộ bảng màu với AdminShell và thẻ tổng hợp.
 */
export default function ReportTableView({ report, previousReport, compareEnabled = true }) {
  const items = orderedReportItems(report);
  const byTime = report.reportType === 'THEO_THOI_GIAN';
  const compareRows = compareEnabled && !byTime;
  const currency = report.tienTe || 'VND';
  const summary = report.summary || {};
  const prevSummary = previousReport?.summary;
  const totalGrowth = calculateGrowth(summary.tongDoanhThu, prevSummary?.tongDoanhThu);
  const totalProfit = Number(summary.tongLoiNhuan ?? 0);

  return (
    <section
      aria-label={`Bảng chi tiết ${REPORT_TITLES[report.reportType] || 'báo cáo'}`}
      className="overflow-hidden rounded-2xl border border-[#dbe4ee] bg-white shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2e8f0] bg-[#f8fafc] px-5 py-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-base font-bold text-[#0f172a]">
            Bảng chi tiết • {REPORT_TITLES[report.reportType]}
          </h3>
          <span className="rounded-full bg-[#dff1fc] px-2.5 py-0.5 text-[11px] font-semibold text-[#0076b6] ring-1 ring-[#bae6fd]/70">
            {items.length} dòng
          </span>
        </div>
        <p className="text-xs text-[#667895]">
          {byTime ? 'Sắp xếp theo thời gian tăng dần' : 'Sắp xếp theo doanh thu giảm dần'}
        </p>
      </div>

      {byTime && compareEnabled && (
        <p className="border-b border-[#e0f2fe] bg-[#f0f9ff] px-5 py-2.5 text-xs text-[#0369a1]">
          Đối chiếu tổng hai kỳ ở các thẻ chỉ số; bảng hiển thị chi tiết từng mốc của kỳ hiện tại.
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-sm">
          <caption className="sr-only">
            {REPORT_TITLES[report.reportType]} từ {formatPeriodDisplay(report.startDate)} đến{' '}
            {formatPeriodDisplay(report.endDate)}
          </caption>
          <thead className="border-b border-[#dbe4ee] bg-[#f5f8fc] text-[11px] font-semibold uppercase tracking-wider text-[#667895]">
            <tr>
              <th scope="col" className="w-16 px-4 py-3.5 text-center">
                {byTime ? 'STT' : 'Hạng'}
              </th>
              <th scope="col" className="px-4 py-3.5">
                {byTime ? 'Thời gian' : report.reportType === 'THEO_HANG' ? 'Hãng hàng không' : 'Nhân viên / Kênh'}
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Số đơn
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Số vé
              </th>
              <th scope="col" className="px-4 py-3.5 text-right">
                Doanh thu
              </th>
              {compareRows ? (
                <>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Kỳ trước
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Chênh lệch
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-right">
                    Tăng trưởng
                  </th>
                </>
              ) : (
                <th scope="col" className="px-4 py-3.5 text-right">
                  Lợi nhuận
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-[#e2e8f0]">
            {items.map((item, index) => {
              const previous = previousRevenue(item, previousReport);
              const growth = calculateGrowth(item.doanhThu, previous);
              const profit = Number(item.loiNhuan ?? 0);
              const labelText = byTime
                ? formatPeriodDisplay(item.key || item.label)
                : item.label || item.key || 'Khách đặt trực tuyến';
              const showTopRank = !byTime && index < 3;

              return (
                <tr
                  key={item.key ?? `online-${index}`}
                  className="bg-white transition-colors even:bg-[#f8fafc]/70 hover:bg-[#f0f9ff]/70"
                >
                  <td className="px-4 py-3.5 text-center text-xs tabular-nums text-[#667895]">
                    {showTopRank ? (
                      <span className="inline-flex size-6 items-center justify-center rounded-full bg-[#dff1fc] text-[11px] font-bold text-[#0076b6] ring-1 ring-[#bae6fd]/70">
                        {index + 1}
                      </span>
                    ) : (
                      index + 1
                    )}
                  </td>
                  <th scope="row" className="px-4 py-3.5 font-medium text-[#172137]">
                    <div>{labelText}</div>
                    {!byTime && item.key && item.label && item.key !== item.label && (
                      <div className="mt-0.5 text-[11px] font-normal text-[#667895]">
                        Mã: {item.key}
                      </div>
                    )}
                  </th>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#3d4c63]">
                    {Number(item.soDonDatCho ?? 0).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-4 py-3.5 text-right tabular-nums text-[#3d4c63]">
                    {Number(item.soVeBanRa ?? 0).toLocaleString('vi-VN')}
                  </td>
                  <td className="px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap text-[#0f172a]">
                    {formatCurrency(item.doanhThu, currency)}
                  </td>
                  {compareRows ? (
                    <>
                      <td className="px-4 py-3.5 text-right tabular-nums whitespace-nowrap text-[#64748b]">
                        {previous == null ? '—' : formatCurrency(previous, currency)}
                      </td>
                      <td
                        className={`px-4 py-3.5 text-right font-medium tabular-nums whitespace-nowrap ${
                          growth.diff == null
                            ? 'text-[#64748b]'
                            : growth.diff >= 0
                              ? 'text-[#047857]'
                              : 'text-[#b91c1c]'
                        }`}
                      >
                        {growth.diff == null
                          ? '—'
                          : `${growth.diff > 0 ? '+' : ''}${formatCurrency(growth.diff, currency)}`}
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <GrowthPill
                          growth={growth}
                          title={previous === 0 ? 'Kỳ trước bằng 0; tỷ lệ tăng trưởng không xác định' : undefined}
                        />
                      </td>
                    </>
                  ) : (
                    <td
                      className={`px-4 py-3.5 text-right font-medium tabular-nums whitespace-nowrap ${
                        profit < 0 ? 'text-[#b91c1c]' : 'text-[#047857]'
                      }`}
                    >
                      {formatCurrency(profit, currency)}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>

          <tfoot className="border-t-2 border-[#bae6fd] bg-[#f0f9ff] text-sm font-semibold text-[#0f172a]">
            <tr>
              <td className="px-4 py-3.5 text-center text-xs font-bold text-[#0076b6]">Σ</td>
              <th scope="row" className="px-4 py-3.5 font-bold text-[#0f172a]">
                Tổng cộng
              </th>
              <td className="px-4 py-3.5 text-right tabular-nums text-[#172137]">
                {Number(summary.tongSoDonDatCho ?? 0).toLocaleString('vi-VN')}
              </td>
              <td className="px-4 py-3.5 text-right tabular-nums text-[#172137]">
                {Number(summary.tongSoVe ?? 0).toLocaleString('vi-VN')}
              </td>
              <td className="px-4 py-3.5 text-right font-bold tabular-nums whitespace-nowrap text-[#0076b6]">
                {formatCurrency(summary.tongDoanhThu ?? 0, currency)}
              </td>
              {compareRows ? (
                <>
                  <td className="px-4 py-3.5 text-right font-medium tabular-nums whitespace-nowrap text-[#475569]">
                    {prevSummary ? formatCurrency(prevSummary.tongDoanhThu ?? 0, currency) : '—'}
                  </td>
                  <td
                    className={`px-4 py-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                      totalGrowth.diff == null
                        ? 'text-[#64748b]'
                        : totalGrowth.diff >= 0
                          ? 'text-[#047857]'
                          : 'text-[#b91c1c]'
                    }`}
                  >
                    {totalGrowth.diff == null
                      ? '—'
                      : `${totalGrowth.diff > 0 ? '+' : ''}${formatCurrency(totalGrowth.diff, currency)}`}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <GrowthPill
                      growth={totalGrowth}
                      title={
                        prevSummary && Number(prevSummary.tongDoanhThu) === 0
                          ? 'Kỳ trước bằng 0; tỷ lệ tăng trưởng không xác định'
                          : undefined
                      }
                    />
                  </td>
                </>
              ) : (
                <td
                  className={`px-4 py-3.5 text-right font-bold tabular-nums whitespace-nowrap ${
                    totalProfit < 0 ? 'text-[#b91c1c]' : 'text-[#047857]'
                  }`}
                >
                  {formatCurrency(totalProfit, currency)}
                </td>
              )}
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
