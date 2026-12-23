import { getPresetDateRange } from '../utils/reportHelpers';

export default function ReportFilterForm({ filter, onChange, onSubmit, loading = false, errors = {} }) {
  function change(event) {
    const { name, type, checked, value } = event.target;
    onChange({ [name]: type === 'checkbox' ? checked : value });
  }

  const inputClass =
    'w-full h-10 rounded-lg border border-[#c9d7e7] bg-white px-3 text-sm text-[#172137] transition focus:border-[#0284c7] focus:outline-2 focus:outline-[#0284c7]/20';

  function select(name, label, options) {
    return (
      <div>
        <label htmlFor={name} className="mb-2 block text-xs font-semibold text-[#3d4c63]">
          {label}
        </label>
        <select
          id={name}
          name={name}
          value={filter[name]}
          onChange={change}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
          className={inputClass}
        >
          {options.map(([value, title]) => (
            <option key={value} value={value}>
              {title}
            </option>
          ))}
        </select>
        {errors[name] && (
          <p id={`${name}-error`} className="mt-1 text-xs text-[#b91c1c]">
            {errors[name]}
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
      className="rounded-2xl border border-[#dbe4ee] bg-white p-6 shadow-xs"
    >
      <fieldset disabled={loading} className="flex min-w-0 flex-col gap-5">
        <legend className="mb-4 text-lg font-bold text-[#0f172a]">Bộ lọc báo cáo</legend>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {select('displayMode', 'Chọn kiểu hiển thị', [
            ['BOTH', 'Biểu đồ đường và bảng'],
            ['CHART', 'Biểu đồ đường (kèm bảng chi tiết)'],
            ['TABLE', 'Chỉ bảng chi tiết'],
          ])}
          {select('reportType', 'Báo cáo theo *', [
            ['THEO_NHAN_VIEN', 'Nhân viên bán hàng'],
            ['THEO_HANG', 'Hãng hàng không'],
            ['THEO_THOI_GIAN', 'Doanh thu theo thời gian'],
          ])}
          {select('groupBy', 'Gom nhóm thời gian', [
            ['DAY', 'Theo ngày'],
            ['MONTH', 'Theo tháng'],
            ['YEAR', 'Theo năm'],
          ])}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-medium text-[#667895]">Chọn nhanh:</span>
          {[
            ['thisWeek', 'Tuần này'],
            ['thisMonth', 'Tháng này'],
            ['thisQuarter', 'Quý này'],
            ['thisYear', 'Năm nay'],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => onChange(getPresetDateRange(value))}
              className="rounded-full border border-[#dbe4ee] bg-[#f5f8fc] px-3 py-1 text-xs font-semibold text-[#3d4c63] transition hover:border-[#bae6fd] hover:bg-[#dff1fc] hover:text-[#0076b6] cursor-pointer"
            >
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            ['startDate', 'Từ ngày *'],
            ['endDate', 'Đến ngày *'],
          ].map(([name, label]) => (
            <div key={name}>
              <label htmlFor={name} className="mb-2 block text-xs font-semibold text-[#3d4c63]">
                {label}
              </label>
              <input
                id={name}
                name={name}
                type="date"
                value={filter[name]}
                min="0001-01-01"
                max="9999-12-31"
                onChange={change}
                aria-invalid={!!errors[name]}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
                className={`${inputClass} ${errors[name] ? 'border-rose-500' : ''}`}
              />
              {errors[name] && (
                <p id={`${name}-error`} role="alert" className="mt-1 text-xs text-[#b91c1c]">
                  {errors[name]}
                </p>
              )}
            </div>
          ))}

          <label className="flex h-10 items-center gap-2 text-sm text-[#3d4c63] xl:mt-6 cursor-pointer">
            <input
              name="comparePrevious"
              type="checkbox"
              checked={filter.comparePrevious}
              onChange={change}
              className="size-4 accent-[#0284c7]"
            />
            So sánh với kỳ trước
          </label>

          <button
            type="submit"
            className="h-10 rounded-lg bg-[#0284c7] px-4 text-sm font-semibold text-white transition hover:bg-[#0369a1] disabled:opacity-60 xl:mt-6 cursor-pointer"
          >
            {loading ? 'Đang tạo báo cáo…' : 'Tạo báo cáo'}
          </button>
        </div>
      </fieldset>
    </form>
  );
}
