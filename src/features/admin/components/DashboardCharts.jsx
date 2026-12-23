import { useId, useState } from 'react';
import { formatCurrency } from '../../../utils/formatters';
import {
  computeNiceMax,
  formatPeriodDisplay,
  formatShortMoney,
} from '../../reports/utils/reportHelpers';

/**
 * Biểu đồ đường + vùng (Area + Line SVG) hiển thị xu hướng doanh thu thật theo thời gian,
 * có hỗ trợ đường đối chiếu kỳ trước.
 */
export function RevenueAreaChart({ items = [], previousItems = [], currency = 'VND', loading = false }) {
  const gradId = useId();
  const [hovered, setHovered] = useState(null);

  if (loading && items.length === 0) {
    return (
      <div className="flex h-[240px] items-center justify-center rounded-xl bg-[#f8fafc] text-sm text-[#667895]">
        Đang tải dữ liệu biểu đồ doanh thu...
      </div>
    );
  }

  if (items.length === 0 && previousItems.length === 0) {
    return (
      <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc]/70 px-6 text-center">
        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-[#e0f2fe] text-[#0284c7]">
          <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 13.5l5.25-5.25 4.5 4.5L21 4.5M21 4.5h-4.5M21 4.5V9"
            />
          </svg>
        </div>
        <p className="text-sm font-semibold text-[#172137]">Chưa có phát sinh doanh thu trong kỳ này</p>
        <p className="mt-1 max-w-sm text-xs text-[#667895]">
          Biểu đồ sẽ tự động hiển thị ngay khi có đơn đặt vé đã thanh toán. Thử chuyển sang kỳ dài hơn (Quý này / Năm nay).
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 236;
  const padLeft = 58;
  const padRight = 20;
  const padTop = 22;
  const padBottom = 38;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const allValues = [
    ...items.map((it) => Number(it.doanhThu || 0)),
    ...previousItems.map((it) => Number(it.doanhThu || 0)),
  ];
  const maxVal = computeNiceMax(allValues);
  const yTicks = [0, 0.25, 0.5, 0.75, 1];

  const toPoints = (list) =>
    list.map((item, idx) => {
      const x = list.length === 1 ? padLeft + innerW / 2 : padLeft + (idx / (list.length - 1)) * innerW;
      const val = Number(item.doanhThu || 0);
      const y = padTop + innerH - (val / maxVal) * innerH;
      const label = formatPeriodDisplay(item.key || item.label || `#${idx + 1}`);
      return {
        x,
        y,
        val,
        tickets: Number(item.soVeBanRa ?? item.soVe ?? 0),
        label,
      };
    });

  const points = toPoints(items);
  const prevPoints = toPoints(previousItems);

  const linePath = (pts) => pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const currLine = points.length > 1 ? linePath(points) : '';
  const areaPath =
    points.length > 1
      ? `${currLine} L ${points[points.length - 1].x} ${padTop + innerH} L ${points[0].x} ${padTop + innerH} Z`
      : '';
  const prevLine = prevPoints.length > 1 ? linePath(prevPoints) : '';
  const labelStep = Math.max(1, Math.ceil(points.length / 6));

  return (
    <div className="relative">
      <div className="mb-2 flex flex-wrap items-center gap-4 text-[11px] font-medium text-[#3d4c63]">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-[#0284c7]" />
          Kỳ hiện tại
        </span>
        {previousItems.length > 0 && (
          <span className="flex items-center gap-1.5">
            <span className="h-0 w-4 border-t-2 border-dashed border-[#94a3b8]" />
            Kỳ trước
          </span>
        )}
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[240px] w-full min-w-[420px] overflow-visible"
          role="img"
          aria-label="Biểu đồ đường xu hướng doanh thu theo thời gian"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0284c7" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {yTicks.map((ratio, idx) => {
            const y = padTop + innerH - ratio * innerH;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke={idx === 0 ? '#cbd5e1' : '#e2e8f0'}
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                />
                <text x={padLeft - 8} y={y + 4} textAnchor="end" fill="#667895" fontSize="10.5">
                  {formatShortMoney(maxVal * ratio)}
                </text>
              </g>
            );
          })}

          <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + innerH} stroke="#cbd5e1" />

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
          {currLine && (
            <path
              d={currLine}
              fill="none"
              stroke="#0284c7"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {prevPoints.map((p, idx) => {
            const isActive = hovered?.series === 'prev' && hovered?.idx === idx;
            return (
              <g
                key={`prev-${p.label}-${idx}`}
                onMouseEnter={() => setHovered({ series: 'prev', idx, pt: p })}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 5 : 3.5}
                  fill={isActive ? '#64748b' : '#ffffff'}
                  stroke="#94a3b8"
                  strokeWidth="2"
                >
                  <title>
                    Kỳ trước • {p.label}: {formatCurrency(p.val, currency)}
                  </title>
                </circle>
                <circle cx={p.x} cy={p.y} r="11" fill="transparent" />
              </g>
            );
          })}

          {points.map((p, idx) => {
            const isActive = hovered?.series === 'curr' && hovered?.idx === idx;
            return (
              <g
                key={`curr-${p.label}-${idx}`}
                onMouseEnter={() => setHovered({ series: 'curr', idx, pt: p })}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                {isActive && (
                  <line
                    x1={p.x}
                    y1={padTop}
                    x2={p.x}
                    y2={padTop + innerH}
                    stroke="#bae6fd"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={isActive ? 6 : 4}
                  fill={isActive ? '#0284c7' : '#ffffff'}
                  stroke="#0284c7"
                  strokeWidth="2.5"
                >
                  <title>
                    {p.label}: {formatCurrency(p.val, currency)} ({p.tickets.toLocaleString('vi-VN')} vé)
                  </title>
                </circle>
                <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
                {(idx % labelStep === 0 || idx === points.length - 1) && (
                  <text x={p.x} y={height - 12} textAnchor="middle" fill="#667895" fontSize="10">
                    {p.label}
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
          className="pointer-events-none absolute top-7 right-3 rounded-xl border border-[#bae6fd] bg-[#101827] px-3.5 py-2.5 text-xs text-white shadow-lg"
        >
          <p className="font-semibold text-[#7dd3fc]">
            {hovered.series === 'prev' ? 'Kỳ trước • ' : ''}
            {hovered.pt.label}
          </p>
          <p className="mt-1 font-bold tabular-nums">{formatCurrency(hovered.pt.val, currency)}</p>
          <p className="text-[11px] text-[#cbd5e1]">
            {hovered.pt.tickets.toLocaleString('vi-VN')} vé bán ra
          </p>
        </div>
      )}
    </div>
  );
}

/**
 * Biểu đồ đường thống kê số vé bán ra theo thời gian (thay thế biểu đồ tròn),
 * kèm tóm tắt tỷ trọng trạng thái vé bằng thanh ngang bên dưới.
 */
export function TicketSalesLineChart({
  items = [],
  previousItems = [],
  paid = 0,
  pending = 0,
  cancelled = 0,
  loading = false,
}) {
  const gradId = useId();
  const [hovered, setHovered] = useState(null);

  const total = paid + pending + cancelled;
  const segments = [
    { key: 'paid', label: 'Đã thanh toán', value: paid, dot: 'bg-emerald-500', bar: 'bg-emerald-500' },
    { key: 'pending', label: 'Chờ thanh toán', value: pending, dot: 'bg-amber-500', bar: 'bg-amber-500' },
    { key: 'cancelled', label: 'Đã hủy', value: cancelled, dot: 'bg-slate-400', bar: 'bg-slate-400' },
  ];

  const width = 360;
  const height = 185;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 30;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const allCounts = [
    ...items.map((it) => Number(it.soVeBanRa ?? it.soVe ?? 0)),
    ...previousItems.map((it) => Number(it.soVeBanRa ?? it.soVe ?? 0)),
  ];
  const maxCount = Math.max(4, Math.ceil(computeNiceMax(allCounts)));
  const yTicks = [0, 0.5, 1];

  const toPoints = (list) =>
    list.map((item, idx) => {
      const x = list.length === 1 ? padLeft + innerW / 2 : padLeft + (idx / (list.length - 1)) * innerW;
      const count = Number(item.soVeBanRa ?? item.soVe ?? 0);
      const y = padTop + innerH - (count / maxCount) * innerH;
      const label = formatPeriodDisplay(item.key || item.label || `#${idx + 1}`);
      return { x, y, count, label };
    });

  const points = toPoints(items);
  const prevPoints = toPoints(previousItems);
  const makePath = (pts) => pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const currLine = points.length > 1 ? makePath(points) : '';
  const areaPath =
    points.length > 1
      ? `${currLine} L ${points[points.length - 1].x} ${padTop + innerH} L ${points[0].x} ${padTop + innerH} Z`
      : '';
  const prevLine = prevPoints.length > 1 ? makePath(prevPoints) : '';
  const labelStep = Math.max(1, Math.ceil(points.length / 4));

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#3d4c63]">
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded bg-emerald-600" />
            Vé kỳ hiện tại
          </span>
          {previousItems.length > 0 && (
            <span className="flex items-center gap-1.5">
              <span className="h-0 w-4 border-t-2 border-dashed border-[#94a3b8]" />
              Kỳ trước
            </span>
          )}
        </div>

        {loading && items.length === 0 ? (
          <div className="flex h-[185px] items-center justify-center rounded-xl bg-[#f8fafc] text-xs text-[#667895]">
            Đang tải dữ liệu vé bán ra...
          </div>
        ) : points.length === 0 && prevPoints.length === 0 ? (
          <div className="flex h-[185px] flex-col items-center justify-center rounded-xl border border-dashed border-[#cbd5e1] bg-[#f8fafc] px-4 text-center">
            <p className="text-xs font-semibold text-[#3d4c63]">Chưa có dữ liệu vé bán trong kỳ</p>
            <p className="mt-1 text-[11px] text-[#667895]">
              Biểu đồ đường sẽ hiển thị ngay khi phát sinh giao dịch vé.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="h-[185px] w-full min-w-[260px]"
              role="img"
              aria-label="Biểu đồ đường số lượng vé bán ra theo thời gian"
            >
              <defs>
                <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#10b981" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {yTicks.map((ratio, idx) => {
                const y = padTop + innerH - ratio * innerH;
                return (
                  <g key={idx}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke={idx === 0 ? '#cbd5e1' : '#e2e8f0'}
                      strokeDasharray={idx === 0 ? undefined : '3 3'}
                    />
                    <text x={padLeft - 6} y={y + 3.5} textAnchor="end" fill="#667895" fontSize="10">
                      {Math.round(maxCount * ratio).toLocaleString('vi-VN')}
                    </text>
                  </g>
                );
              })}

              <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + innerH} stroke="#cbd5e1" />

              {areaPath && <path d={areaPath} fill={`url(#${gradId})`} />}
              {prevLine && (
                <path
                  d={prevLine}
                  fill="none"
                  stroke="#94a3b8"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                />
              )}
              {currLine && (
                <path
                  d={currLine}
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {prevPoints.map((p, idx) => (
                <g
                  key={`pv-${p.label}-${idx}`}
                  onMouseEnter={() => setHovered({ series: 'prev', pt: p })}
                  onMouseLeave={() => setHovered(null)}
                  className="cursor-pointer"
                >
                  <circle cx={p.x} cy={p.y} r="3" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.8">
                    <title>
                      Kỳ trước • {p.label}: {p.count.toLocaleString('vi-VN')} vé
                    </title>
                  </circle>
                  <circle cx={p.x} cy={p.y} r="9" fill="transparent" />
                </g>
              ))}

              {points.map((p, idx) => {
                const isActive = hovered?.series === 'curr' && hovered?.pt?.label === p.label;
                return (
                  <g
                    key={`cv-${p.label}-${idx}`}
                    onMouseEnter={() => setHovered({ series: 'curr', pt: p })}
                    onMouseLeave={() => setHovered(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isActive ? 5 : 3.5}
                      fill={isActive ? '#059669' : '#ffffff'}
                      stroke="#059669"
                      strokeWidth="2.2"
                    >
                      <title>
                        {p.label}: {p.count.toLocaleString('vi-VN')} vé
                      </title>
                    </circle>
                    <circle cx={p.x} cy={p.y} r="11" fill="transparent" />
                    {(idx % labelStep === 0 || idx === points.length - 1) && (
                      <text x={p.x} y={height - 10} textAnchor="middle" fill="#667895" fontSize="9.5">
                        {/^\d{2}\/\d{2}\/\d{4}$/.test(p.label) ? p.label.slice(0, 5) : p.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {hovered && (
          <div
            role="status"
            className="pointer-events-none absolute top-6 right-1 rounded-lg border border-emerald-200 bg-[#101827] px-2.5 py-1.5 text-[11px] text-white shadow-md"
          >
            <p className="font-semibold text-emerald-300">
              {hovered.series === 'prev' ? 'Kỳ trước • ' : ''}
              {hovered.pt.label}
            </p>
            <p className="font-bold tabular-nums">{hovered.pt.count.toLocaleString('vi-VN')} vé</p>
          </div>
        )}
      </div>

      {/* Tóm tắt trạng thái toàn bộ vé trên hệ thống */}
      <div className="w-full space-y-2.5 border-t border-[#e2e8f0] pt-3.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#172137]">Phân bổ trạng thái vé</span>
          <span className="font-bold tabular-nums text-[#0f172a]">{total.toLocaleString('vi-VN')} vé</span>
        </div>
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
          return (
            <div key={seg.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 text-[#3d4c63]">
                  <span className={`size-2 rounded-full ${seg.dot}`} />
                  {seg.label}
                </span>
                <span className="font-semibold tabular-nums text-[#0f172a]">
                  {seg.value.toLocaleString('vi-VN')}{' '}
                  <span className="font-normal text-[#667895]">({pct}%)</span>
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#f1f5f9]">
                <div className={`h-full rounded-full ${seg.bar} transition-all`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Thanh tỷ trọng doanh thu theo hãng hàng không.
 */
export function AirlineRevenueBars({ items = [], currency = 'VND' }) {
  if (!items.length) {
    return (
      <p className="text-xs text-[#667895]">
        Chưa có số liệu doanh thu theo hãng trong kỳ đã chọn.
      </p>
    );
  }

  const total = items.reduce((sum, it) => sum + Number(it.doanhThu || 0), 0) || 1;
  const barColors = ['bg-[#0284c7]', 'bg-[#0ea5e9]', 'bg-[#38bdf8]', 'bg-[#6366f1]', 'bg-[#10b981]'];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {items.slice(0, 4).map((it, idx) => {
        const amount = Number(it.doanhThu || 0);
        const pct = Math.round((amount / total) * 100);
        return (
          <div
            key={it.key || it.label || idx}
            className="rounded-xl border border-[#e2e8f0] bg-[#f8fafc] p-3"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="truncate font-semibold text-[#172137]">{it.label || it.key}</span>
              <span className="shrink-0 font-bold tabular-nums text-[#0076b6]">{pct}%</span>
            </div>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#e2e8f0]">
              <div
                className={`h-full rounded-full ${barColors[idx % barColors.length]}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11px] font-medium tabular-nums text-[#667895]">
              {formatCurrency(amount, currency)}
            </p>
          </div>
        );
      })}
    </div>
  );
}
