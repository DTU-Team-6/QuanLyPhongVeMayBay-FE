import { formatCurrency } from '../../../utils/formatters';
import { calculateGrowth, formatGrowth } from '../utils/reportHelpers';

export default function ReportSummaryCards({
  summary,
  previousSummary,
  compareEnabled = true,
  currency = 'VND',
}) {
  const revenueGrowth = calculateGrowth(summary.tongDoanhThu, previousSummary?.tongDoanhThu);
  const ticketGrowth = calculateGrowth(summary.tongSoVe, previousSummary?.tongSoVe);
  const cards = [
    {
      title: 'Tổng doanh thu',
      value: formatCurrency(summary.tongDoanhThu, currency),
      previous: previousSummary ? formatCurrency(previousSummary.tongDoanhThu, currency) : null,
      growth: revenueGrowth,
      accent: 'border-t-[#0284c7]',
      iconWrap: 'bg-[#e0f2fe] text-[#0284c7] ring-[#bae6fd]/70',
      icon: (
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 18.75a60.07 60.07 0 0115.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 013 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 00-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 01-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 003 15h-.75M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
          />
        </svg>
      ),
    },
    {
      title: 'Số vé đã bán',
      value: `${Number(summary.tongSoVe ?? 0).toLocaleString('vi-VN')} vé`,
      previous: previousSummary ? `${Number(previousSummary.tongSoVe ?? 0).toLocaleString('vi-VN')} vé` : null,
      growth: ticketGrowth,
      accent: 'border-t-emerald-500',
      iconWrap: 'bg-[#ecfdf5] text-[#047857] ring-emerald-200/70',
      icon: (
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a2.999 2.999 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z"
          />
        </svg>
      ),
    },
    {
      title: compareEnabled ? 'Tăng trưởng doanh thu' : 'Lợi nhuận',
      value: compareEnabled ? formatGrowth(revenueGrowth) : formatCurrency(summary.tongLoiNhuan, currency),
      note: compareEnabled
        ? !previousSummary
          ? 'Chưa có dữ liệu đối chiếu'
          : revenueGrowth.percent == null
            ? 'Kỳ trước bằng 0; tỷ lệ tăng trưởng không xác định'
            : `${revenueGrowth.diff >= 0 ? 'Tăng' : 'Giảm'} ${formatCurrency(Math.abs(revenueGrowth.diff), currency)}`
        : 'Doanh thu trừ tổng giá gốc',
      accent: compareEnabled && revenueGrowth.isPositive === false ? 'border-t-rose-500' : 'border-t-sky-400',
      iconWrap:
        compareEnabled && revenueGrowth.isPositive === false
          ? 'bg-[#fef2f2] text-[#b91c1c] ring-rose-200/70'
          : 'bg-[#f0f9ff] text-[#0369a1] ring-[#bae6fd]/70',
      icon: (
        <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
          />
        </svg>
      ),
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`min-w-0 rounded-2xl border border-[#dbe4ee] border-t-[3px] ${card.accent} bg-white p-5 shadow-xs transition hover:border-[#bae6fd]`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-[#667895]">{card.title}</p>
              <p className="mt-2 break-words text-[24px] font-bold tracking-tight tabular-nums text-[#0f172a]">
                {card.value}
              </p>
            </div>
            <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ring-1 ${card.iconWrap}`}>
              {card.icon}
            </span>
          </div>

          {compareEnabled && card.growth && (
            <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#e2e8f0] pt-3 text-xs text-[#64748b]">
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                  card.growth.percent == null
                    ? 'bg-[#f1f5f9] text-[#64748b] ring-[#e2e8f0]'
                    : card.growth.isPositive === false
                      ? 'bg-[#fef2f2] text-[#b91c1c] ring-rose-200/70'
                      : 'bg-[#ecfdf5] text-[#047857] ring-emerald-200/70'
                }`}
              >
                {formatGrowth(card.growth)}
              </span>
              <span>• {card.previous ? `${card.previous} kỳ trước` : 'Chưa có dữ liệu đối chiếu'}</span>
            </div>
          )}

          {card.note && (
            <p className="mt-3.5 border-t border-[#e2e8f0] pt-3 text-xs text-[#64748b]">
              {card.note}
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
