import { useId, useState } from 'react';
import { formatCurrency } from '../../../utils/formatters';
import {
  buildAirlineLineSeries,
  computeNiceMax,
  formatPeriodDisplay,
  formatShortMoney,
  orderedReportItems,
} from '../utils/reportHelpers';

const W = 680;
const H = 264;
const LEFT = 68;
const RIGHT = 24;
const TOP = 26;
const BOTTOM = 52;
const INNER_W = W - LEFT - RIGHT;
const INNER_H = H - TOP - BOTTOM;

function truncateLabel(text, maxLen = 14) {
  const s = String(text ?? '');
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

function dayValue(value) {
  const text = String(value || '');
  const date = text.length === 4 ? `${text}-01-01` : text.length === 7 ? `${text}-01` : text;
  const ms = new Date(`${date}T00:00:00Z`).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function buildTimePoints(report, maxValue) {
  if (!report) return [];
  const start = dayValue(report.startDate);
  const end = dayValue(report.endDate);
  return orderedReportItems(report).map((item) => {
    const ratio = end === start ? 0.5 : Math.max(0, Math.min(1, (dayValue(item.key) - start) / (end - start)));
    const val = Number(item.doanhThu || 0);
    return {
      key: String(item.key ?? ''),
      axisLabel: formatPeriodDisplay(item.key || item.label),
      fullLabel: formatPeriodDisplay(item.label || item.key),
      value: val,
      tickets: Number(item.soVeBanRa ?? item.soVe ?? 0),
      x: LEFT + ratio * INNER_W,
      y: TOP + INNER_H - (val / maxValue) * INNER_H,
    };
  });
}

function ResponsiveLineChart({
  ariaLabel,
  currentPoints,
  previousPoints = [],
  maxValue,
  currency = 'VND',
  compareEnabled = false,
  showArea = true,
  currentLabel = 'Kỳ hiện tại',
  previousLabel = 'Kỳ trước',
  lineColor = '#0284c7',
  emptyMessage = 'Chưa có dữ liệu biểu đồ để hiển thị.',
}) {
  const gradId = useId();
  const [hovered, setHovered] = useState(null);

  if (currentPoints.length === 0 && previousPoints.length === 0) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-6 text-center">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0284c7]">
          <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 13.5l5.25-5.25 4.5 4.5L21 4.5M21 4.5h-4.5M21 4.5V9"
            />
          </svg>
        </div>
        <p className="text-sm font-medium text-[#3d4c63]">{emptyMessage}</p>
      </div>
    );
  }

  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const makePath = (pts) => pts.map((p, idx) => `${idx ? 'L' : 'M'} ${p.x} ${p.y}`).join(' ');
  const currentLine = currentPoints.length > 1 ? makePath(currentPoints) : '';
  const areaPath =
    showArea && currentPoints.length > 1
      ? `${currentLine} L ${currentPoints[currentPoints.length - 1].x} ${TOP + INNER_H} L ${currentPoints[0].x} ${TOP + INNER_H} Z`
      : '';
  const prevLine = compareEnabled && previousPoints.length > 1 ? makePath(previousPoints) : '';
  const labelStep = Math.max(1, Math.ceil(currentPoints.length / 6));

  return (
    <div className="relative">
      <div className="overflow-x-auto">
        <svg
          role="img"
          aria-label={ariaLabel}
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-[460px]"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={lineColor} stopOpacity="0.24" />
              <stop offset="100%" stopColor={lineColor} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Lưới ngang & nhãn trục Y */}
          {ticks.map((ratio) => {
            const y = TOP + INNER_H - ratio * INNER_H;
            return (
              <g key={ratio}>
                <line
                  x1={LEFT}
                  x2={W - RIGHT}
                  y1={y}
                  y2={y}
                  stroke={ratio === 0 ? '#cbd5e1' : '#e2e8f0'}
                  strokeDasharray={ratio === 0 ? undefined : '4 4'}
                />
                <text
                  x={LEFT - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#667895"
                  fontSize="11"
                >
                  {formatShortMoney(maxValue * ratio)}
                </text>
              </g>
            );
          })}

          {/* Trục Y */}
          <line x1={LEFT} x2={LEFT} y1={TOP} y2={TOP + INNER_H} stroke="#cbd5e1" />

          {/* Vùng tô & đường kỳ hiện tại */}
          {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
          {prevLine && (
            <path
              d={prevLine}
              fill="none"
              stroke="#94a3b8"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {currentLine && (
            <path
              d={currentLine}
              fill="none"
              stroke={lineColor}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Điểm dữ liệu kỳ trước */}
          {compareEnabled &&
            previousPoints.map((pt, idx) => {
              const isActive = hovered?.series === 'prev' && hovered?.idx === idx;
              return (
                <g
                  key={`prev-${pt.key}-${idx}`}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered({ series: 'prev', idx, pt })}
                  onMouseLeave={() => setHovered(null)}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 5 : 3.5}
                    fill={isActive ? '#64748b' : '#ffffff'}
                    stroke="#94a3b8"
                    strokeWidth="2"
                  >
                    <title>
                      {previousLabel} • {pt.fullLabel}: {formatCurrency(pt.value, currency)}
                    </title>
                  </circle>
                  <circle cx={pt.x} cy={pt.y} r="11" fill="transparent" />
                </g>
              );
            })}

          {/* Điểm dữ liệu kỳ hiện tại & nhãn trục X */}
          {currentPoints.map((pt, idx) => {
            const isActive = hovered?.series === 'curr' && hovered?.idx === idx;
            const showLabel =
              idx % labelStep === 0 || idx === currentPoints.length - 1;
            return (
              <g
                key={`curr-${pt.key}-${idx}`}
                className="cursor-pointer"
                onMouseEnter={() => setHovered({ series: 'curr', idx, pt })}
                onMouseLeave={() => setHovered(null)}
              >
                {isActive && (
                  <line
                    x1={pt.x}
                    x2={pt.x}
                    y1={TOP}
                    y2={TOP + INNER_H}
                    stroke="#bae6fd"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isActive ? 6 : 4}
                  fill={isActive ? lineColor : '#ffffff'}
                  stroke={lineColor}
                  strokeWidth="2.5"
                >
                  <title>
                    {currentLabel} • {pt.fullLabel}: {formatCurrency(pt.value, currency)}
                    {pt.tickets != null ? ` (${pt.tickets.toLocaleString('vi-VN')} vé)` : ''}
                    {pt.previousValue != null
                      ? ` | ${previousLabel}: ${formatCurrency(pt.previousValue, currency)}`
                      : ''}
                  </title>
                </circle>
                <circle cx={pt.x} cy={pt.y} r="12" fill="transparent" />
                {showLabel && (
                  <text
                    x={pt.x}
                    y={H - 22}
                    textAnchor="middle"
                    fontSize="10.5"
                    fill="#667895"
                  >
                    {truncateLabel(pt.axisLabel, 15)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {hovered && (
        <div
          role="status"
          className="pointer-events-none absolute top-2 right-2 z-10 max-w-[230px] rounded-xl border border-[#bae6fd] bg-[#101827] px-3.5 py-2.5 text-xs text-white shadow-lg"
        >
          <p className="font-semibold text-[#7dd3fc]">
            {hovered.series === 'prev' ? `${previousLabel} • ` : ''}
            {hovered.pt.fullLabel}
          </p>
          <p className="mt-1 font-bold tabular-nums">
            {formatCurrency(hovered.pt.value, currency)}
          </p>
          {hovered.pt.tickets != null && (
            <p className="text-[11px] text-[#cbd5e1]">
              {hovered.pt.tickets.toLocaleString('vi-VN')} vé bán ra
            </p>
          )}
          {hovered.pt.previousValue != null && (
            <p className="mt-1 border-t border-white/10 pt-1 text-[11px] text-[#cbd5e1]">
              {previousLabel}: {formatCurrency(hovered.pt.previousValue, currency)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Biểu đồ đường doanh thu theo thời gian, doanh thu theo hãng hàng không (đã thay thế biểu đồ tròn)
 * và biểu đồ thanh xếp hạng doanh thu theo nhân viên.
 */
export default function ReportChartView({
  selectedReport,
  trendReport,
  previousTrend,
  airlineReport,
  previousAirlineReport = null,
  compareEnabled = true,
}) {
  const staff =
    selectedReport?.reportType === 'THEO_NHAN_VIEN' ? orderedReportItems(selectedReport) : [];
  const maxStaffRevenue = Math.max(1, ...staff.map((item) => Number(item.doanhThu || 0)));

  const currency = trendReport?.tienTe || airlineReport?.tienTe || selectedReport?.tienTe || 'VND';
  const trendValues = [
    ...(trendReport?.items || []),
    ...(compareEnabled ? previousTrend?.items || [] : []),
  ].map((item) => Number(item.doanhThu || 0));
  const trendMax = computeNiceMax(trendValues);
  const currentTrendPoints = buildTimePoints(trendReport, trendMax);
  const previousTrendPoints = compareEnabled ? buildTimePoints(previousTrend, trendMax) : [];

  const airlineCurrency = airlineReport?.tienTe || currency;
  const airlineSeries = buildAirlineLineSeries(
    airlineReport,
    compareEnabled ? previousAirlineReport : null
  );
  const airlineValues = airlineSeries.flatMap((item) =>
    compareEnabled && item.previousDoanhThu != null
      ? [item.doanhThu, item.previousDoanhThu]
      : [item.doanhThu]
  );
  const airlineMax = computeNiceMax(airlineValues);
  const airlineTotal = airlineSeries.reduce((sum, item) => sum + item.doanhThu, 0);
  const hasPrevAirline =
    compareEnabled && airlineSeries.some((item) => item.previousDoanhThu != null);

  const airlineCurrentPoints = airlineSeries.map((item, idx) => {
    const x =
      airlineSeries.length === 1
        ? LEFT + INNER_W / 2
        : LEFT + (idx / (airlineSeries.length - 1)) * INNER_W;
    return {
      key: String(item.key),
      axisLabel: item.label,
      fullLabel: item.label,
      value: item.doanhThu,
      tickets: item.soVeBanRa,
      previousValue: hasPrevAirline ? item.previousDoanhThu : null,
      x,
      y: TOP + INNER_H - (item.doanhThu / airlineMax) * INNER_H,
    };
  });

  const airlinePreviousPoints = hasPrevAirline
    ? airlineSeries.map((item, idx) => {
        const x =
          airlineSeries.length === 1
            ? LEFT + INNER_W / 2
            : LEFT + (idx / (airlineSeries.length - 1)) * INNER_W;
        const val = Number(item.previousDoanhThu || 0);
        return {
          key: String(item.key),
          axisLabel: item.label,
          fullLabel: item.label,
          value: val,
          tickets: null,
          x,
          y: TOP + INNER_H - (val / airlineMax) * INNER_H,
        };
      })
    : [];

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
      {staff.length > 0 && (
        <section
          className="rounded-2xl border border-[#dbe4ee] bg-white p-5 shadow-xs xl:col-span-12"
          aria-label="Biểu đồ doanh thu theo nhân viên"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-[#0f172a]">Doanh thu theo nhân viên</h3>
              <p className="mt-0.5 text-xs text-[#667895]">
                Kỳ hiện tại • Sắp xếp theo doanh thu giảm dần
              </p>
            </div>
            <span className="rounded-full bg-[#dff1fc] px-2.5 py-0.5 text-[11px] font-semibold text-[#0076b6] ring-1 ring-[#bae6fd]/70">
              {staff.length} đối tượng
            </span>
          </div>
          <ol className="mt-5 space-y-3.5">
            {staff.map((item, index) => {
              const rev = Number(item.doanhThu || 0);
              const widthPct = Math.max(0, (rev / maxStaffRevenue) * 100);
              return (
                <li
                  key={item.key ?? `online-${index}`}
                  className="grid grid-cols-1 items-center gap-2 text-sm sm:grid-cols-[200px_1fr]"
                >
                  <span className="truncate font-medium text-[#172137]">
                    <span className="mr-1.5 text-xs font-semibold text-[#0076b6]">{index + 1}.</span>
                    {item.label || item.key || 'Khách đặt trực tuyến'}
                  </span>
                  <div className="flex items-center gap-3">
                    <div className="h-3 flex-1 overflow-hidden rounded-full bg-[#e0f2fe]" aria-hidden="true">
                      <div
                        className="h-full rounded-full bg-[#0284c7] transition-all"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span className="w-32 shrink-0 text-right text-xs font-bold tabular-nums text-[#0f172a]">
                      {formatCurrency(rev, selectedReport.tienTe)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {/* Biểu đồ đường: Xu hướng doanh thu theo thời gian */}
      <section
        aria-label="Biểu đồ đường xu hướng doanh thu"
        className="min-w-0 rounded-2xl border border-[#dbe4ee] bg-white p-5 shadow-xs xl:col-span-6"
      >
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0f172a]">Xu hướng doanh thu</h3>
            <p className="mt-0.5 text-xs text-[#667895]">
              {trendReport
                ? `Tổng ${formatCurrency(trendReport.summary.tongDoanhThu, currency)} • Đơn vị trục: ${currency}`
                : 'Chưa tải được dữ liệu biểu đồ.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#3d4c63]">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-[#0284c7]" />
              Kỳ hiện tại
            </span>
            {compareEnabled && previousTrend && (
              <span className="flex items-center gap-1.5">
                <span className="h-0 w-4 border-t-2 border-dashed border-[#94a3b8]" />
                Kỳ trước
              </span>
            )}
          </div>
        </div>

        <ResponsiveLineChart
          ariaLabel="Biểu đồ đường xu hướng doanh thu theo thời gian. Di chuột vào điểm để xem ngày và số tiền."
          currentPoints={currentTrendPoints}
          previousPoints={previousTrendPoints}
          maxValue={trendMax}
          currency={currency}
          compareEnabled={compareEnabled && !!previousTrend}
          emptyMessage={
            trendReport
              ? 'Chưa có giao dịch trong kỳ đã chọn.'
              : 'Không có dữ liệu biểu đồ để hiển thị.'
          }
        />

        <p className="mt-2 text-[11px] text-[#667895]">
          Các điểm biểu thị các mốc có giao dịch.
          {compareEnabled && previousTrend
            ? ' Hai kỳ được căn theo vị trí tương đối trong khoảng ngày.'
            : ''}
        </p>
      </section>

      {/* Biểu đồ đường: Doanh thu theo hãng hàng không (thay thế biểu đồ tròn) */}
      <section
        aria-label="Biểu đồ đường doanh thu theo hãng hàng không"
        className="min-w-0 rounded-2xl border border-[#dbe4ee] bg-white p-5 shadow-xs xl:col-span-6"
      >
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-[#0f172a]">Doanh thu theo hãng hàng không</h3>
            <p className="mt-0.5 text-xs text-[#667895]">
              {airlineReport
                ? `Biểu đồ đường • Tổng ${formatCurrency(airlineReport.summary.tongDoanhThu, airlineCurrency)}`
                : 'Chưa tải được dữ liệu theo hãng.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#3d4c63]">
            <span className="flex items-center gap-1.5">
              <span className="h-0.5 w-4 rounded bg-[#0284c7]" />
              Kỳ hiện tại
            </span>
            {hasPrevAirline && (
              <span className="flex items-center gap-1.5">
                <span className="h-0 w-4 border-t-2 border-dashed border-[#94a3b8]" />
                Kỳ trước
              </span>
            )}
          </div>
        </div>

        <ResponsiveLineChart
          ariaLabel="Biểu đồ đường doanh thu theo từng hãng hàng không. Di chuột vào điểm để xem tên hãng và số tiền."
          currentPoints={airlineCurrentPoints}
          previousPoints={airlinePreviousPoints}
          maxValue={airlineMax}
          currency={airlineCurrency}
          compareEnabled={hasPrevAirline}
          emptyMessage={
            airlineReport
              ? 'Chưa có doanh thu theo hãng trong kỳ.'
              : 'Chưa tải được dữ liệu theo hãng.'
          }
        />

        {airlineSeries.length > 0 && airlineTotal > 0 && (
          <ul className="mt-3 grid grid-cols-1 gap-2 border-t border-[#e2e8f0] pt-3 sm:grid-cols-2">
            {airlineSeries.slice(0, 4).map((item) => {
              const pct = (item.doanhThu / airlineTotal) * 100;
              return (
                <li
                  key={item.key}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2 text-xs"
                >
                  <span className="min-w-0 truncate font-medium text-[#172137]">{item.label}</span>
                  <span className="shrink-0 font-bold tabular-nums text-[#0076b6]">
                    {pct.toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
